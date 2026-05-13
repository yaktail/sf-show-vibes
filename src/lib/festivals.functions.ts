import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { findTopTrackForBand, SpotifyRateLimitedError } from "@/lib/spotify.server";

export type Festival = {
  slug: string;
  name: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;
  location: string;
  bands: string[];
};

// Curated festival list. Drop a festival here when its end date has passed.
const FESTIVALS: Festival[] = [
  {
    slug: "redwood-mountain-faire",
    name: "Redwood Mountain Faire",
    startDate: "2026-05-30",
    endDate: "2026-05-31",
    location: "Roaring Camp Railroads, Felton, CA",
    bands: [
      "AJ Lee & Blue Summit",
      "Melvin Seals",
      "Tommy Castro",
      "Jive Machine",
      "Floratura",
    ],
  },
  {
    slug: "fathers-day-bluegrass",
    name: "Father's Day Bluegrass Festival",
    startDate: "2026-06-18",
    endDate: "2026-06-21",
    location: "Nevada County Fairgrounds, Grass Valley, CA",
    bands: [
      "Sam Grisman Project",
      "The Po' Ramblin' Boys",
      "Missy Raines",
      "The Price Sisters",
      "Darol Anger",
      "Broken Compass Bluegrass",
    ],
  },
  {
    slug: "ten-mile-creek-revival",
    name: "Ten Mile Creek Revival",
    startDate: "2026-06-26",
    endDate: "2026-06-28",
    location: "Black Oak Ranch, Laytonville, CA",
    bands: [
      "The Brothers Comatose",
      "AJ Lee & Blue Summit",
      "Iris DeMent",
      "Paul Thorn",
      "Las Cafeteras",
      "Dustbowl Revival",
      "Dom Flemons",
      "T Sisters",
      "Wolf Jett",
      "Joe Craven",
    ],
  },
  {
    slug: "redwood-ramble",
    name: "Redwood Ramble",
    startDate: "2026-07-16",
    endDate: "2026-07-19",
    location: "Camp Navarro, Mendocino County, CA",
    bands: [
      "Molly Tuttle",
      "Dumpstaphunk",
      "Sierra Hull",
      "Dan Tyminski",
      "Steve Poltz",
      "Miko Marks",
      "Water Tower",
      "Jelly Bread",
      "Magnolia Boulevard",
    ],
  },
];

export type TrackInfo = {
  spotify_track_id: string | null;
  spotify_url: string | null;
  top_track_ids: string[];
};

export type FestivalsTracks = {
  tracks: Record<string, TrackInfo>;
  pending: string[]; // band names still missing — client should poll again
};

const norm = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "").trim();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function upcomingFestivals(): Festival[] {
  const today = new Date().toISOString().slice(0, 10);
  return FESTIVALS.filter((f) => f.endDate >= today).sort((a, b) =>
    a.startDate.localeCompare(b.startDate),
  );
}

// FAST: return festival metadata immediately — no Spotify calls.
export const getFestivals = createServerFn({ method: "GET" }).handler(
  async (): Promise<Festival[]> => upcomingFestivals(),
);

// Skip re-attempting a band whose last lookup ran inside this window — keeps
// the client poll from re-trying the same unfindable band forever within a
// single session. runRefresh's STALE_DAYS gate still retries on manual Refresh.
const RECENT_ATTEMPT_MS = 60 * 60 * 1000;

// SLOWER: return whatever tracks we have cached, and enrich a small batch
// of missing bands on each call. Client polls until `pending` is empty.
export const getFestivalTracks = createServerFn({ method: "GET" }).handler(
  async (): Promise<FestivalsTracks> => {
    const allBands = Array.from(new Set(upcomingFestivals().flatMap((f) => f.bands)));
    if (!allBands.length) return { tracks: {}, pending: [] };

    const { data: existing } = await supabaseAdmin
      .from("band_tracks")
      .select("band_name, spotify_track_id, spotify_url, top_track_ids, artist_name, checked_at")
      .in("band_name", allBands);
    const have = new Map((existing ?? []).map((b) => [b.band_name, b]));

    const recentCutoff = Date.now() - RECENT_ATTEMPT_MS;
    const missing = allBands.filter((band) => {
      const row = have.get(band);
      if (!row) return true;
      if (row.spotify_track_id || row.top_track_ids?.length) return false;
      // Failed lookup we just made — don't loop on it this session.
      if (row.checked_at && new Date(row.checked_at).getTime() > recentCutoff) return false;
      return true;
    });

    // Enrich a small batch this call so the response stays snappy.
    const batch = missing.slice(0, 2);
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
            rateLimitedThisBatch = true;
            break;
          }
          if (attempt === 3) {
            console.error(`festival enrich failed "${band}":`, e);
            break;
          }
          await sleep(600 * attempt);
        }
      }
      // Only upsert on a concrete answer. If undefined (rate limit or
      // exhausted retries), leave the band in `pending` so we retry later.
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
        have.set(band, row);
      }
      await sleep(400);
    }

    const tracks: Record<string, TrackInfo> = {};
    for (const band of allBands) {
      const row = have.get(band);
      tracks[band] = {
        spotify_track_id: row?.spotify_track_id ?? null,
        spotify_url: row?.spotify_url ?? null,
        top_track_ids: row?.top_track_ids ?? [],
      };
    }
    const pending = missing.slice(batch.length);
    return { tracks, pending };
  },
);
