import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { scrapeCurrentWeek } from "@/lib/foopee.server";
import { findPreviewsForBand, ITunesRateLimitedError } from "@/lib/itunes.server";
import { pacificToday, addDays, SCHEDULE_DAYS_AHEAD } from "@/lib/schedule-window";

const STALE_DAYS = 30;

export async function runRefresh(): Promise<{ ok: true; shows: number; enriched: number }> {
  const { data: run, error: runErr } = await supabaseAdmin
    .from("scrape_runs")
    .insert({ status: "running" })
    .select()
    .single();
  if (runErr || !run) throw runErr ?? new Error("could not create scrape_run");

  try {
    // Scrape/store window anchored to Pacific today (no 10pm cutoff — today's
    // rows stay in the DB through the whole Pacific day; the display query
    // applies the 10pm rollover).
    const startStr = pacificToday();
    const endStr = addDays(startStr, SCHEDULE_DAYS_AHEAD);
    const anchor = new Date(startStr + "T12:00:00Z");
    const shows = await scrapeCurrentWeek(anchor, SCHEDULE_DAYS_AHEAD, startStr);

    await supabaseAdmin
      .from("shows")
      .delete()
      .gte("show_date", startStr)
      .lte("show_date", endStr);

    if (shows.length) {
      const { error: insErr } = await supabaseAdmin.from("shows").insert(shows);
      if (insErr) throw insErr;
    }

    // Priority order: SF headliners first, then other headliners, then
    // everyone else. Wall-time-limited runs (Workers) get the most
    // user-visible bands enriched before timing out.
    const isSfVenue = (v: string) =>
      /,\s*s\.?\s*f\.?\s*$/i.test(v) || /,\s*s\.?f\.?,/i.test(v);
    const tier1: string[] = [];
    const tier2: string[] = [];
    const tier3: string[] = [];
    const seen = new Set<string>();
    for (const s of shows) {
      const bands = (s.bands ?? []).map((b) => b.trim()).filter(Boolean);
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
    const staleCutoff = new Date(Date.now() - STALE_DAYS * 86400_000).toISOString();

    const norm = (s: string) =>
      s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "").trim();

    let enriched = 0;
    if (uniqueBands.length) {
      const { data: existing } = await supabaseAdmin
        .from("band_tracks")
        .select("band_name, checked_at, preview_urls, artist_name, artwork_url")
        .in("band_name", uniqueBands);
      const existingMap = new Map(
        (existing ?? []).map((b) => [b.band_name, b]),
      );
      // Two passes, both in priority order: first bands that need a PREVIEW
      // (the visible play button), then artwork-only backfill with whatever
      // budget remains. This keeps artwork backfill from starving preview
      // coverage for newly-added (future-week) bands.
      const needsPreview = (b: string): boolean => {
        const row = existingMap.get(b);
        if (!row) return true;
        if (!row.preview_urls || row.preview_urls.length === 0) return true; // retry misses
        // Re-enrich rows where the saved artist isn't actually this band.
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
      // Worker wall-time guard: stop accepting new bands after ~50s so we
      // always reach the scrape_runs status update. Next cron run resumes
      // where we left off because needsPreview filters on empty preview_urls.
      const startedAt = Date.now();
      const WALL_BUDGET_MS = 4 * 60_000;
      // Survive iTunes 403s instead of bailing on the first one. Back off,
      // continue with the next band, and only give up the whole run if 403s
      // are sustained (signaling a persistent block on this egress IP).
      const BACKOFFS_MS = [5_000, 15_000, 45_000];
      let consecutive403 = 0;
      const MAX_CONSECUTIVE_403 = 10;
      let lastErrorNote: string | null = null;

      for (const band of toEnrich) {
        if (Date.now() - startedAt > WALL_BUDGET_MS) {
          lastErrorNote = "wall-time budget reached; partial run";
          break;
        }
        if (consecutive403 >= MAX_CONSECUTIVE_403) {
          lastErrorNote = `iTunes 403 sustained (${consecutive403} in a row); aborting run`;
          console.error(lastErrorNote);
          break;
        }
        let match;
        let attempts = 0;
        while (attempts < 3) {
          try {
            match = await findPreviewsForBand(band);
            consecutive403 = 0;
            break;
          } catch (e) {
            if (e instanceof ITunesRateLimitedError) {
              consecutive403++;
              const wait = BACKOFFS_MS[Math.min(consecutive403 - 1, BACKOFFS_MS.length - 1)];
              await new Promise((r) => setTimeout(r, wait));
              // Don't retry this band on 403 — move on so one stubborn IP
              // block doesn't burn the whole wall-time budget on one name.
              break;
            }
            attempts++;
            const msg = e instanceof Error ? e.message : String(e);
            if (attempts >= 3) {
              console.error(`enrich gave up for "${band}": ${msg}`);
              break;
            }
            await new Promise((r) => setTimeout(r, 1500 * attempts));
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
        // Gentle pacing — iTunes tolerates ~20 req/min per IP before 403s.
        // Small jitter so multiple Worker instances don't all hit at the same tick.
        const jitter = 250 + Math.floor(Math.random() * 500);
        await new Promise((r) => setTimeout(r, 1500 + jitter));
      }

      if (lastErrorNote) {
        // Record on the run so this regression is visible in scrape_runs.
        await supabaseAdmin
          .from("scrape_runs")
          .update({ error: lastErrorNote })
          .eq("id", run.id);
      }
    }

    await supabaseAdmin
      .from("scrape_runs")
      .update({
        status: "ok",
        finished_at: new Date().toISOString(),
        shows_count: shows.length,
        bands_enriched: enriched,
      })
      .eq("id", run.id);

    return { ok: true, shows: shows.length, enriched };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await supabaseAdmin
      .from("scrape_runs")
      .update({ status: "error", finished_at: new Date().toISOString(), error: msg })
      .eq("id", run.id);
    throw e;
  }
}
