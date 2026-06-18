// Standalone band-preview enrichment — runs OFF the Cloudflare Worker.
//
// Why this exists: Apple's iTunes Search API returns 403 to the Worker's shared
// datacenter egress IP, so the in-Worker cron enriches 0 bands (it scrapes shows
// fine, but every iTunes call is rate-limited). This script does the *enrichment*
// half of runRefresh from a non-blocked IP (GitHub Actions / a dev box), reading
// the shows the Worker already scraped and writing playable preview URLs back to
// band_tracks. The Worker keeps scraping; this fills in the play buttons.
//
// Run: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run enrich
import { createClient } from "@supabase/supabase-js";
import { findPreviewsForBand, ITunesRateLimitedError } from "../src/lib/itunes.server";
import { pacificToday, addDays, SCHEDULE_DAYS_AHEAD } from "../src/lib/schedule-window";

const STALE_DAYS = 30;
// Pacing between iTunes calls. iTunes tolerates ~20-40 req/min per IP before
// 403s; 1500ms (≈40/min) matches the Worker's proven setting. Override with
// ENRICH_PACE_MS if a fresh runner IP needs gentler pacing.
const PACE_MS = Number(process.env.ENRICH_PACE_MS ?? 1500);

function env(name: string): string {
  const v = process.env[name];
  if (!v) {
    console.error(`Missing required env var: ${name}`);
    process.exit(2);
  }
  return v;
}

const supabase = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
});

const norm = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "").trim();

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
  // headliners, then everyone else — so a time-limited run still covers the
  // most user-visible bands first.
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

  // band_tracks rows for these bands (chunked — .in() lists have a URL limit).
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

  let enriched = 0;
  let withPreview = 0;
  let misses = 0;
  for (const band of toEnrich) {
    let match;
    let attempts = 0;
    while (attempts < 3) {
      try {
        match = await findPreviewsForBand(band);
        break;
      } catch (e) {
        if (e instanceof ITunesRateLimitedError) {
          console.error(
            `[enrich] 403 RATE LIMITED on "${band}" after ${enriched} enriched — ` +
              `this runner's IP is throttled by iTunes. Stopping.`,
          );
          await summarize(enriched, withPreview, misses, toEnrich.length, true);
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
    const { error: upErr } = await supabase.from("band_tracks").upsert({
      band_name: band,
      artist_name: match.artist_name,
      store_url: match.store_url,
      preview_urls: match.preview_urls,
      artwork_url: match.artwork_url,
      checked_at: new Date().toISOString(),
    });
    if (upErr) throw upErr;
    enriched++;
    if (match.preview_urls.length) withPreview++;
    else misses++;
    if (enriched % 25 === 0) {
      console.log(`[enrich]   …${enriched}/${toEnrich.length} (${withPreview} with previews)`);
    }
    await sleep(PACE_MS);
  }

  await summarize(enriched, withPreview, misses, toEnrich.length, false);
}

async function summarize(
  enriched: number,
  withPreview: number,
  misses: number,
  total: number,
  rateLimited: boolean,
) {
  console.log(
    `[enrich] done — enriched ${enriched}/${total} ` +
      `(${withPreview} got previews, ${misses} honest misses)` +
      (rateLimited ? " [STOPPED: rate limited]" : ""),
  );
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

main().catch((e) => {
  console.error("[enrich] fatal:", e);
  process.exit(1);
});
