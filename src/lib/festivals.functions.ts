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
  location: string;
  bands: string[];
};

// Curated festival list. Drop a festival here when its end date has passed.
const FESTIVALS: Festival[] = [
  {
    slug: "sf-oldtime-bluegrass",
    name: "SF Old-Time & Bluegrass Festival",
    startDate: "2026-06-06",
    endDate: "2026-06-06",
    location: "Salesforce Park, San Francisco, CA",
    bands: [
      "The BG Stringband",
      "The Jimmy Touzel Bluegrass Explosion",
      "Critical Grass",
      "Bitchcraft",
      "The Deep Thicket Dwellers",
      "Spencer Krenz & Friends",
      "Bluegrass Holiday",
      "Rare Company",
      "Significant Otter",
      "The Rounder Circle",
    ],
  },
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
