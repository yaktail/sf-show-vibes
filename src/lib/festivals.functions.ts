import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { findTopTrackForBand } from "@/lib/spotify.server";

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

export type FestivalWithTracks = Festival & {
  tracks: Record<
    string,
    { spotify_track_id: string | null; spotify_url: string | null; top_track_ids: string[] }
  >;
};

export const getFestivals = createServerFn({ method: "GET" }).handler(
  async (): Promise<FestivalWithTracks[]> => {
    const today = new Date().toISOString().slice(0, 10);
    const upcoming = FESTIVALS.filter((f) => f.endDate >= today).sort((a, b) =>
      a.startDate.localeCompare(b.startDate),
    );
    const allBands = Array.from(new Set(upcoming.flatMap((f) => f.bands)));
    if (!allBands.length) return [];

    const { data: existing } = await supabaseAdmin
      .from("band_tracks")
      .select("band_name, spotify_track_id, spotify_url, top_track_ids, artist_name")
      .in("band_name", allBands);
    const have = new Map((existing ?? []).map((b) => [b.band_name, b]));

    // Enrich missing or stale rows. Spotify client-credentials rate limits
    // hard, so retry on 429 with backoff and add a small delay between calls.
    const norm = (s: string) =>
      s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "").trim();
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    let budget = 12; // cap per-request work; remaining bands fill in next load
    for (const band of allBands) {
      const row = have.get(band);
      if (row && row.spotify_track_id && row.artist_name && norm(row.artist_name) === norm(band)) continue;
      if (budget-- <= 0) break;
      let match;
      for (let attempt = 1; attempt <= 4; attempt++) {
        try {
          match = await findTopTrackForBand(band);
          break;
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          if (attempt === 4) {
            console.error(`festival enrich gave up for "${band}": ${msg}`);
            break;
          }
          await sleep(800 * attempt);
        }
      }
      if (!match) continue;
      await supabaseAdmin.from("band_tracks").upsert({
        band_name: band,
        ...match,
        checked_at: new Date().toISOString(),
      });
      have.set(band, { band_name: band, ...match });
      await sleep(150);
    }

    return upcoming.map((f) => ({
      ...f,
      tracks: Object.fromEntries(
        f.bands.map((b) => {
          const row = have.get(b);
          return [
            b,
            {
              spotify_track_id: row?.spotify_track_id ?? null,
              spotify_url: row?.spotify_url ?? null,
              top_track_ids: row?.top_track_ids ?? [],
            },
          ];
        }),
      ),
    }));
  },
);
