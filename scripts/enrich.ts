// Standalone band-preview enrichment — runs OFF the Cloudflare Worker.
//
// Why this exists: Apple's iTunes Search API returns 403 to the Worker's shared
// datacenter egress IP, so the in-Worker cron scrapes shows fine but enriches 0
// bands — most acts get no play button. This script runs from a non-blocked IP
// (GitHub Actions): it READS the shows the Worker already scraped (public anon
// key), resolves preview URLs from iTunes, and POSTs the results to the Worker's
// token-gated /enrich-write endpoint, which holds the service_role key and does
// the band_tracks upsert. The key never leaves the Worker.
//
// Env:
//   SUPABASE_URL        public project URL          (reads)
//   SUPABASE_ANON_KEY   public publishable key      (reads)
//   ENRICH_ENDPOINT     https://…/api/public/cron/enrich-write  (writes)
//   ENRICH_TOKEN        shared secret, matches the Worker's ENRICH_TOKEN
import { createClient } from "@supabase/supabase-js";
import { findPreviewsForBand, ITunesRateLimitedError, type PreviewMatch } from "../src/lib/itunes.server";
import { pacificToday, addDays, SCHEDULE_DAYS_AHEAD } from "../src/lib/schedule-window";

const STALE_DAYS = 30;
const PACE_MS = Number(process.env.ENRICH_PACE_MS ?? 1500);
const WRITE_BATCH = 50;

function env(name: string): string {
  const v = process.env[name];
  if (!v) {
    console.error(`Missing required env var: ${name}`);
    process.exit(2);
  }
  return v;
}

const SUPABASE_URL = env("SUPABASE_URL");
const ANON_KEY = env("SUPABASE_ANON_KEY");
const ENRICH_ENDPOINT = env("ENRICH_ENDPOINT");
const ENRICH_TOKEN = env("ENRICH_TOKEN");

// Anon key gives read access to shows + band_tracks (writes go through the
// Worker endpoint, which has the service_role key).
const supabase = createClient(SUPABASE_URL, ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const norm = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "").trim();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type WriteRow = { band_name: string } & PreviewMatch;

// POST a batch of resolved rows to the Worker, which upserts them.
async function flush(rows: WriteRow[]): Promise<void> {
  if (!rows.length) return;
  const res = await fetch(ENRICH_ENDPOINT, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${ENRICH_TOKEN}`,
    },
    body: JSON.stringify({ rows }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`write endpoint ${res.status}: ${text.slice(0, 200)}`);
  }
}

async function main() {
  const startStr = pacificToday();
  const endStr = addDays(startStr, SCHEDULE_DAYS_AHEAD);
  console.log(`[enrich] window ${startStr} … ${endStr}`);

  const { data: shows, error } = await supabase
    .from("shows")
    .select("venue, bands")
    .gte("show_date", startStr)
    .lte("show_date", endStr);
  if (error) throw error;

  // Priority order (mirrors refresh.server.ts): SF headliners, other
  // headliners, then everyone else.
  const isSfVenue = (v: string) =>
    /,\s*s\.?\s*f\.?\s*$/i.test(v) || /,\s*s\.?f\.?,/i.test(v);
  const tier1: string[] = [];
  const tier2: string[] = [];
  const tier3: string[] = [];
  const seen = new Set<string>();
  for (const s of shows ?? []) {
    const bands = (s.bands ?? []).map((b: string) => b.trim()).filter(Boolean);
    if (!bands.length) continue;
    const headliner = bands[0];
    if (!seen.has(headliner)) {
      seen.add(headliner);
      if (isSfVenue(s.venue)) tier1.push(headliner);
      else tier2.push(headliner);
    }
    for (let i = 1; i < bands.length; i++) {
      const b = bands[i];
      if (!seen.has(b)) {
        seen.add(b);
        tier3.push(b);
      }
    }
  }
  const uniqueBands = [...tier1, ...tier2, ...tier3];
  console.log(`[enrich] ${shows?.length ?? 0} shows, ${uniqueBands.length} unique bands`);
  if (!uniqueBands.length) return;

  const staleCutoff = new Date(Date.now() - STALE_DAYS * 86400_000).toISOString();

  const existingMap = new Map<string, {
    band_name: string;
    checked_at: string;
    preview_urls: string[] | null;
    artist_name: string | null;
    artwork_url: string | null;
  }>();
  for (let i = 0; i < uniqueBands.length; i += 100) {
    const chunk = uniqueBands.slice(i, i + 100);
    const { data, error: e } = await supabase
      .from("band_tracks")
      .select("band_name, checked_at, preview_urls, artist_name, artwork_url")
      .in("band_name", chunk);
    if (e) throw e;
    for (const row of data ?? []) existingMap.set(row.band_name, row);
  }

  const needsPreview = (b: string): boolean => {
    const row = existingMap.get(b);
    if (!row) return true;
    if (!row.preview_urls || row.preview_urls.length === 0) return true; // retry misses
    if (!row.artist_name || norm(row.artist_name) !== norm(b)) return true;
    return row.checked_at < staleCutoff;
  };
  const needsArtworkOnly = (b: string): boolean => {
    const row = existingMap.get(b);
    return !!row && !needsPreview(b) && !row.artwork_url;
  };
  const toEnrich = [
    ...uniqueBands.filter(needsPreview),
    ...uniqueBands.filter(needsArtworkOnly),
  ];
  console.log(`[enrich] ${toEnrich.length} bands need enrichment`);

  let resolved = 0;
  let withPreview = 0;
  let misses = 0;
  let pending: WriteRow[] = [];

  for (const band of toEnrich) {
    let match: PreviewMatch | undefined;
    let attempts = 0;
    while (attempts < 3) {
      try {
        match = await findPreviewsForBand(band);
        break;
      } catch (e) {
        if (e instanceof ITunesRateLimitedError) {
          console.error(
            `[enrich] 403 RATE LIMITED on "${band}" after ${resolved} resolved — ` +
              `this runner's IP is throttled by iTunes. Flushing and stopping.`,
          );
          await flush(pending);
          summarize(resolved, withPreview, misses, toEnrich.length, true);
          return;
        }
        attempts++;
        const msg = e instanceof Error ? e.message : String(e);
        if (attempts >= 3) {
          console.error(`[enrich] gave up for "${band}": ${msg}`);
          break;
        }
        await sleep(1500 * attempts);
      }
    }
    if (!match) continue;
    pending.push({ band_name: band, ...match });
    resolved++;
    if (match.preview_urls.length) withPreview++;
    else misses++;
    if (pending.length >= WRITE_BATCH) {
      await flush(pending);
      pending = [];
      console.log(`[enrich]   …${resolved}/${toEnrich.length} written (${withPreview} with previews)`);
    }
    await sleep(PACE_MS);
  }

  await flush(pending);
  summarize(resolved, withPreview, misses, toEnrich.length, false);
}

function summarize(
  resolved: number,
  withPreview: number,
  misses: number,
  total: number,
  rateLimited: boolean,
) {
  console.log(
    `[enrich] done — wrote ${resolved}/${total} ` +
      `(${withPreview} got previews, ${misses} honest misses)` +
      (rateLimited ? " [STOPPED: rate limited]" : ""),
  );
}

main().catch((e) => {
  console.error("[enrich] fatal:", e);
  process.exit(1);
});
