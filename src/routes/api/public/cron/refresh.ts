import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { scrapeCurrentWeek } from "@/lib/foopee.server";
import { findTopTrackForBand } from "@/lib/spotify.server";

const STALE_DAYS = 30;

async function runRefresh() {
  const { data: run, error: runErr } = await supabaseAdmin
    .from("scrape_runs")
    .insert({ status: "running" })
    .select()
    .single();
  if (runErr || !run) throw runErr ?? new Error("could not create scrape_run");

  try {
    const today = new Date();
    const shows = await scrapeCurrentWeek(today);

    // Replace this week's shows
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    const startStr = start.toISOString().slice(0, 10);
    const endStr = end.toISOString().slice(0, 10);

    await supabaseAdmin
      .from("shows")
      .delete()
      .gte("show_date", startStr)
      .lte("show_date", endStr);

    if (shows.length) {
      const { error: insErr } = await supabaseAdmin.from("shows").insert(shows);
      if (insErr) throw insErr;
    }

    // Collect unique bands and enrich any missing or stale
    const uniqueBands = Array.from(
      new Set(shows.flatMap((s) => s.bands).map((b) => b.trim()).filter(Boolean)),
    );
    const staleCutoff = new Date(Date.now() - STALE_DAYS * 86400_000).toISOString();

    let enriched = 0;
    if (uniqueBands.length) {
      const { data: existing } = await supabaseAdmin
        .from("band_tracks")
        .select("band_name, checked_at")
        .in("band_name", uniqueBands);
      const existingMap = new Map((existing ?? []).map((b) => [b.band_name, b.checked_at]));

      const toEnrich = uniqueBands.filter((b) => {
        const c = existingMap.get(b);
        return !c || c < staleCutoff;
      });

      // Sequential to be polite to Spotify; small N anyway
      for (const band of toEnrich) {
        try {
          const match = await findTopTrackForBand(band);
          await supabaseAdmin.from("band_tracks").upsert({
            band_name: band,
            ...match,
            checked_at: new Date().toISOString(),
          });
          enriched++;
        } catch (e) {
          console.error(`enrich failed for "${band}":`, e);
        }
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

export const Route = createFileRoute("/api/public/cron/refresh")({
  server: {
    handlers: {
      POST: async () => {
        try {
          const result = await runRefresh();
          return Response.json(result);
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          console.error("refresh error:", e);
          return new Response(JSON.stringify({ ok: false, error: msg }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
      GET: async () => {
        // Allow GET for easy manual trigger from a browser
        try {
          const result = await runRefresh();
          return Response.json(result);
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          return new Response(JSON.stringify({ ok: false, error: msg }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});
