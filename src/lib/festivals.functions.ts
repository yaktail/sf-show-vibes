import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { findPreviewsForBand, ITunesRateLimitedError } from "@/lib/itunes.server";

const STALE_DAYS = 30;
const ENRICH_SLEEP_MS = 1500;

export type Festival = {
  slug: string;
  name: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;
  // Overrides the computed date range in the UI — for festivals whose exact
  // dates aren't announced yet. startDate/endDate still need real (nominal)
  // values so sorting/filtering keeps working.
  dateLabel?: string;
  location: string;
  bands: string[];
};

// Curated festival list. Drop a festival here when its end date has passed.
const FESTIVALS: Festival[] = [
  {
    slug: "sonoma-county-bluegrass-folk",
    name: "Sonoma County Bluegrass & Folk Festival",
    startDate: "2027-03-13",
    endDate: "2027-03-13",
    location: "Sonoma County Fairgrounds, Santa Rosa, CA",
    bands: [],
  },
  {
    slug: "winterwondergrass-tahoe",
    name: "WinterWonderGrass Tahoe",
    startDate: "2027-04-01",
    endDate: "2027-04-03",
    location: "Palisades Tahoe, Olympic Valley, CA",
    bands: [],
  },
  {
    slug: "parkfield-bluegrass",
    name: "Parkfield Bluegrass Festival",
    startDate: "2027-05-06",
    endDate: "2027-05-09",
    location: "Parkfield, CA",
    bands: [],
  },
  {
    slug: "golden-road-gathering",
    name: "Golden Road Gathering",
    startDate: "2027-05-14",
    endDate: "2027-05-16",
    location: "Mendocino County Fairgrounds, Boonville, CA",
    bands: [],
  },
  {
    slug: "strawberry-music-festival",
    name: "Strawberry Music Festival",
    startDate: "2027-05-27",
    endDate: "2027-05-30",
    location: "Camp Mather, Groveland, CA",
    bands: [],
  },
  {
    slug: "fathers-day-bluegrass",
    name: "Father's Day Bluegrass Festival",
    startDate: "2027-06-17",
    endDate: "2027-06-20",
    location: "Nevada County Fairgrounds, Grass Valley, CA",
    bands: [],
  },
  {
    slug: "ten-mile-creek-revival",
    name: "Ten Mile Creek Revival",
    startDate: "2027-06-25",
    endDate: "2027-06-27",
    location: "Black Oak Ranch, Laytonville, CA",
    bands: [],
  },
  {
    slug: "high-sierra-music-festival",
    name: "High Sierra Music Festival",
    startDate: "2027-07-01",
    endDate: "2027-07-04",
    location: "Plumas-Sierra County Fairgrounds, Quincy, CA",
    bands: [],
  },
  {
    slug: "redwood-ramble",
    name: "Redwood Ramble",
    startDate: "2027-07-15",
    endDate: "2027-07-18",
    location: "Camp Navarro, Mendocino County, CA",
    bands: [],
  },
  {
    slug: "hardly-strictly-bluegrass",
    name: "Hardly Strictly Bluegrass",
    startDate: "2027-10-01",
    endDate: "2027-10-03",
    dateLabel: "October (TBA)",
    location: "Golden Gate Park, San Francisco, CA",
    bands: [],
  },
  {
    slug: "hangtown",
    name: "Hangtown Halloween Ball",
    startDate: "2027-10-15",
    endDate: "2027-10-17",
    dateLabel: "October (TBA)",
    location: "El Dorado County Fairgrounds, Placerville, CA",
    bands: [],
  },
];

export type TrackInfo = {
  store_url: string | null;
  preview_urls: string[];
};

export type FestivalsTracks = {
  tracks: Record<string, TrackInfo>;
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

// Read-only: returns whatever tracks are cached. Enrichment happens
// offline in the cron handler — see runFestivalEnrichment below.
export const getFestivalTracks = createServerFn({ method: "GET" }).handler(
  async (): Promise<FestivalsTracks> => {
    const allBands = Array.from(new Set(upcomingFestivals().flatMap((f) => f.bands)));
    if (!allBands.length) return { tracks: {} };

    const { data: existing } = await supabaseAdmin
      .from("band_tracks")
      .select("band_name, store_url, preview_urls")
      .in("band_name", allBands);
    const have = new Map((existing ?? []).map((b) => [b.band_name, b]));

    const tracks: Record<string, TrackInfo> = {};
    for (const band of allBands) {
      const row = have.get(band);
      tracks[band] = {
        store_url: row?.store_url ?? null,
        preview_urls: row?.preview_urls ?? [],
      };
    }
    return { tracks };
  },
);

// Background enrichment for festival bands. Called by the hourly cron in
// src/server.ts. Mirrors runRefresh's contract: priority order, throttled,
// aborts on rate-limit.
export async function runFestivalEnrichment(): Promise<{ enriched: number }> {
  const allBands = Array.from(new Set(upcomingFestivals().flatMap((f) => f.bands)));
  if (!allBands.length) return { enriched: 0 };

  const { data: existing } = await supabaseAdmin
    .from("band_tracks")
    .select("band_name, preview_urls, artist_name, artwork_url, checked_at")
    .in("band_name", allBands);
  const have = new Map((existing ?? []).map((b) => [b.band_name, b]));
  const staleCutoff = new Date(Date.now() - STALE_DAYS * 86400_000).toISOString();

  // Previews first (the visible play button), then artwork-only backfill — so
  // artwork doesn't starve preview coverage.
  const needsPreview = (b: string): boolean => {
    const row = have.get(b);
    if (!row) return true;
    if (!row.preview_urls?.length) return true;
    if (!row.artist_name || norm(row.artist_name) !== norm(b)) return true;
    return row.checked_at < staleCutoff;
  };
  const needsArtworkOnly = (b: string): boolean => {
    const row = have.get(b);
    return !!row && !needsPreview(b) && !row.artwork_url;
  };
  const toEnrich = [...allBands.filter(needsPreview), ...allBands.filter(needsArtworkOnly)];

  let enriched = 0;
  let rateLimited = false;
  for (const band of toEnrich) {
    if (rateLimited) break;
    let match;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        match = await findPreviewsForBand(band);
        break;
      } catch (e) {
        if (e instanceof ITunesRateLimitedError) {
          rateLimited = true;
          break;
        }
        if (attempt === 3) {
          console.error(`festival enrich failed "${band}":`, e);
          break;
        }
        await sleep(1500 * attempt);
      }
    }
    if (!match) continue;
    await supabaseAdmin.from("band_tracks").upsert({
      band_name: band,
      artist_name: match.artist_name,
      store_url: match.store_url,
      preview_urls: match.preview_urls,
      artwork_url: match.artwork_url,
      checked_at: new Date().toISOString(),
    });
    enriched++;
    await sleep(ENRICH_SLEEP_MS);
  }
  return { enriched };
}
