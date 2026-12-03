// Hourly cron entry point. Runs offline so page visits never hit Spotify.
import { runRefresh } from "@/lib/refresh.server";
import { runFestivalEnrichment } from "@/lib/festivals.functions";

// GitHub's own schedule trigger for enrich.yml is unreliable in practice (it
// fires far less often than its "hourly" cron implies — a known platform
// limitation, not a config issue). The Worker's own cron is reliable, so use
// it to kick enrich.yml via workflow_dispatch instead of trusting GitHub's
// scheduler alone. enrich.yml's schedule trigger stays as a backup.
async function triggerGithubEnrich(): Promise<void> {
  const token = process.env.GITHUB_DISPATCH_TOKEN;
  if (!token) {
    console.error("[cron] GITHUB_DISPATCH_TOKEN not set; skipping enrich.yml dispatch");
    return;
  }
  try {
    const res = await fetch(
      "https://api.github.com/repos/yaktail/sf-show-vibes/actions/workflows/enrich.yml/dispatches",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "sfmusic-live-worker",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ref: "main" }),
      },
    );
    if (!res.ok) {
      console.error(`[cron] enrich.yml dispatch failed: ${res.status} ${await res.text()}`);
    } else {
      console.log("[cron] dispatched enrich.yml");
    }
  } catch (e) {
    console.error("[cron] enrich.yml dispatch threw:", e);
  }
}

export async function runScheduledEnrichment(): Promise<void> {
  console.log("[cron] starting scheduled enrichment");
  try {
    const r = await runRefresh();
    console.log(`[cron] runRefresh: ${r.shows} shows scraped, ${r.enriched} bands enriched`);
  } catch (e) {
    console.error("[cron] runRefresh failed:", e);
  }
  try {
    const r = await runFestivalEnrichment();
    console.log(`[cron] festival enrichment: ${r.enriched} bands enriched`);
  } catch (e) {
    console.error("[cron] runFestivalEnrichment failed:", e);
  }
  await triggerGithubEnrich();
}
