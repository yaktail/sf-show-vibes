import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { runRefresh } from "@/lib/refresh.server";
import { findTopTrackForBand, SpotifyRateLimitedError } from "@/lib/spotify.server";

type TrackRow = {
  spotify_track_id: string | null;
  spotify_url: string | null;
  artist_name: string | null;
  top_track_ids: string[];
};

export type WeekShow = {
  id: string;
  show_date: string;
  venue: string;
  bands: string[];
  show_time: string | null;
  price: string | null;
  age: string | null;
  notes: string | null;
  tracks: Record<string, TrackRow>;
};

export type WeekData = {
  shows: WeekShow[];
  lastUpdated: string | null;
  pending: string[]; // bands still needing enrichment — client polls until empty
};

const RECENT_ATTEMPT_MS = 60 * 60 * 1000;
const ENRICH_BATCH = 2;
const INTER_BAND_SLEEP_MS = 400;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Matches the client-side check in src/routes/index.tsx — keep in sync.
function isSfVenue(venue: string): boolean {
  return /,\s*s\.?\s*f\.?\s*$/i.test(venue) || /,\s*s\.?f\.?,/i.test(venue);
}

export const getThisWeek = createServerFn({ method: "GET" }).handler(async (): Promise<WeekData> => {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const startStr = start.toISOString().slice(0, 10);
  const endStr = end.toISOString().slice(0, 10);

  const { data: shows, error } = await supabaseAdmin
    .from("shows")
    .select("*")
    .gte("show_date", startStr)
    .lte("show_date", endStr)
    .order("show_date", { ascending: true })
    .order("venue", { ascending: true });
  if (error) throw error;

  // Priority tiers for enrichment order — bands a user is most likely to
  // care about get a play button first:
  //   1. Headliners (band[0]) at SF venues
  //   2. Headliners at non-SF venues
  //   3. Everyone else, in date asc / venue asc / position asc order
  const tier1: string[] = [];
  const tier2: string[] = [];
  const tier3: string[] = [];
  const seenBands = new Set<string>();
  for (const s of shows ?? []) {
    const bands = s.bands ?? [];
    if (!bands.length) continue;
    const headliner = bands[0];
    if (!seenBands.has(headliner)) {
      seenBands.add(headliner);
      if (isSfVenue(s.venue)) tier1.push(headliner);
      else tier2.push(headliner);
    }
    for (let i = 1; i < bands.length; i++) {
      const b = bands[i];
      if (!seenBands.has(b)) {
        seenBands.add(b);
        tier3.push(b);
      }
    }
  }
  const orderedBands = [...tier1, ...tier2, ...tier3];

  let trackMap = new Map<string, TrackRow & { checked_at: string | null }>();
  if (orderedBands.length) {
    const { data: tracks } = await supabaseAdmin
      .from("band_tracks")
      .select("band_name, spotify_track_id, spotify_url, artist_name, top_track_ids, checked_at")
      .in("band_name", orderedBands);
    trackMap = new Map(
      (tracks ?? []).map((t) => [
        t.band_name,
        {
          spotify_track_id: t.spotify_track_id,
          spotify_url: t.spotify_url,
          artist_name: t.artist_name,
          top_track_ids: t.top_track_ids ?? [],
          checked_at: t.checked_at ?? null,
        },
      ]),
    );
  }

  // Pick bands that need a Spotify lookup. Skip recent attempts so the
  // client poll doesn't hammer the same unfindable band every 1.5s.
  const recentCutoff = Date.now() - RECENT_ATTEMPT_MS;
  const missing = orderedBands.filter((band) => {
    const row = trackMap.get(band);
    if (!row) return true;
    if (row.spotify_track_id || row.top_track_ids.length) return false;
    if (row.checked_at && new Date(row.checked_at).getTime() > recentCutoff) return false;
    return true;
  });

  const batch = missing.slice(0, ENRICH_BATCH);
  let rateLimitedThisBatch = false;
  for (const band of batch) {
    if (rateLimitedThisBatch) break;
    let match;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        match = await findTopTrackForBand(band);
        break;
      } catch (e) {
        if (e instanceof SpotifyRateLimitedError) {
          // Stop trying further bands in this batch — they'd just deepen
          // the rate limit. Don't upsert; next poll cycle will retry.
          rateLimitedThisBatch = true;
          break;
        }
        if (attempt === 3) {
          console.error(`week enrich failed "${band}":`, e);
          break;
        }
        await sleep(600 * attempt);
      }
    }
    // Only upsert when we got a concrete answer from Spotify (success or
    // a definite "no match"). Skipping on undefined leaves the band in
    // `pending` so the next poll retries it.
    if (match !== undefined) {
      const row = {
        band_name: band,
        spotify_track_id: match.spotify_track_id,
        spotify_url: match.spotify_url,
        preview_url: match.preview_url,
        artist_name: match.artist_name ?? band,
        top_track_ids: match.top_track_ids,
        checked_at: new Date().toISOString(),
      };
      await supabaseAdmin.from("band_tracks").upsert(row);
      trackMap.set(band, { ...row, checked_at: row.checked_at });
    }
    await sleep(INTER_BAND_SLEEP_MS);
  }

  const { data: lastRun } = await supabaseAdmin
    .from("scrape_runs")
    .select("finished_at")
    .eq("status", "ok")
    .order("finished_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const emptyTrack: TrackRow = { spotify_track_id: null, spotify_url: null, artist_name: null, top_track_ids: [] };
  return {
    shows: (shows ?? []).map((s) => ({
      id: s.id,
      show_date: s.show_date,
      venue: s.venue,
      bands: s.bands ?? [],
      show_time: s.show_time,
      price: s.price,
      age: s.age,
      notes: s.notes,
      tracks: Object.fromEntries(
        (s.bands ?? []).map((b: string) => {
          const t = trackMap.get(b);
          return [
            b,
            t
              ? {
                  spotify_track_id: t.spotify_track_id,
                  spotify_url: t.spotify_url,
                  artist_name: t.artist_name,
                  top_track_ids: t.top_track_ids,
                }
              : emptyTrack,
          ];
        }),
      ),
    })),
    lastUpdated: lastRun?.finished_at ?? null,
    pending: missing.slice(batch.length),
  };
});

export const triggerRefresh = createServerFn({ method: "POST" }).handler(async () => {
  return runRefresh();
});
