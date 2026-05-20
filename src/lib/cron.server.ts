// Hourly cron entry point. Runs offline so page visits never hit Spotify.
import { runRefresh } from "@/lib/refresh.server";
import { runFestivalEnrichment } from "@/lib/festivals.functions";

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
}
