## Why most play buttons disappeared

Newsprint mode (and every other view) only shows a play button when the band's row in `band_tracks` has at least one `preview_urls` entry. Right now:

- 305 distinct bands are on shows in the next 7 days
- Only **9** of them have any preview URL cached
- **286** have never been resolved at all

The data pipeline is healthy up to the iTunes step:

- The cron (`/api/public/cron/refresh`) ran every day this week — 363 shows were freshly scraped today at 13:00 UTC.
- But every run since **June 9** finished in ~1 second with `bands_enriched: 0`. The last healthy run was June 8 (915 bands in ~23 minutes).

### Root cause

`src/lib/refresh.server.ts` treats the first iTunes 403 as fatal:

```ts
if (e instanceof ITunesRateLimitedError) {
  rateLimited = true;   // -> break out of the whole enrichment loop
  break;
}
```

Cloudflare Workers share egress IPs with millions of other tenants, and Apple's iTunes Search API aggressively 403s those ranges. As soon as the cron's first call gets a 403, the loop bails before enriching anyone — and the next run, 24 hours later, hits the same wall. The schedule keeps refreshing, the cache keeps emptying out as bands roll off the 7‑day window, so coverage decays toward zero. That's what you're seeing.

The two bands that do still play are the handful enriched before June 9 that are still on this week's bill.

## Fix

Make enrichment resilient to iTunes 403s instead of giving up:

1. **Back off, don't break.** On `ITunesRateLimitedError`, sleep with exponential backoff (e.g. 5s → 15s → 45s, capped) and continue to the next band. Keep a rolling counter; only abandon the run if we hit, say, 10 consecutive 403s (signaling a sustained block), otherwise resume.
2. **Cap total wall time** at ~50s so we stay within Worker CPU budget, recording partial progress in `scrape_runs.bands_enriched`. Next run resumes where we left off because `needsPreview` already filters on `preview_urls.length === 0`.
3. **Randomize User-Agent + add a small jitter** (250–750 ms) between requests to look less like a bot and reduce co-tenant collisions.
4. **Schedule the cron more often** (e.g. every 3 hours instead of daily) so partial-progress runs catch up within a day even when iTunes is grumpy.
5. **Log the failure mode** to `scrape_runs.error` when a run aborts due to sustained 403s, so this regression is visible next time.

### Files touched

- `src/lib/refresh.server.ts` — replace the `break` with backoff + per-run consecutive-403 budget + wall-time cap.
- `src/lib/itunes.server.ts` — small UA randomization + jitter helper (no behavior change to callers).
- `supabase/migrations/<new>.sql` — update the pg_cron schedule for `refresh` from daily to every 3 hours.

### Out of scope

- Switching off iTunes (e.g. back to Spotify, or to Deezer). We can revisit if 403s remain dominant after the changes above; the current code path is fine if it just stops surrendering on the first refusal.
- Any UI changes in newsprint mode — the play button logic is correct, it just has no data to render.