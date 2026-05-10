## SF Live Music This Week

A single-page weekly schedule of SF live music, sourced from foopee.com (Steve Koepke's "The List"), grouped by date, filterable by venue, with an inline Spotify player for each band (link out when no track is found).

### How it works

1. A scheduled job scrapes foopee's "by-date" page for the current week once a day.
2. The parser extracts shows: date, venue, bands, time, price, age restriction.
3. For each unique band, we look up the top track on Spotify and cache the track ID.
4. Results are cached in the database; the page reads from cache (fast, no scrape on visit).
5. Frontend renders a date-grouped list with a venue filter dropdown and a Spotify embed per show (falls back to a "Search on Spotify" link if no match).

### Pages

- `/` — Weekly schedule. Header, venue filter, date-grouped show cards with embedded players. Last-updated timestamp.

### Data model (Lovable Cloud)

- `shows` — id, show_date, venue, bands (text[]), time, price, age, raw_line, week_key, scraped_at
- `band_tracks` — band_name (pk), spotify_track_id (nullable), spotify_url (nullable), checked_at
- `scrape_runs` — id, started_at, finished_at, shows_count, status, error

### Backend

- Server function `scrapeFoopee` — fetches the current week's by-date page, parses `<li>` entries with regex/cheerio, upserts into `shows`, deletes stale rows for the week. Uses Lovable AI Gateway? No — pure HTML parsing, no AI needed.
- Server function `enrichBandTracks` — for any band missing from `band_tracks` or older than 30 days, calls Spotify Search API and stores the top track. Batched, rate-limited.
- Public route `/api/public/cron/refresh` — triggered daily by pg_cron; runs scrape then enrich. Protected by a shared secret header.
- Server function `getThisWeek` — returns shows joined with `band_tracks` for the frontend.

### Spotify integration

- Requires a Spotify developer app (free): client ID + secret stored as Lovable Cloud secrets.
- Server-side client-credentials flow (no user login needed) to call the Search API.
- Embed renders `<iframe src="https://open.spotify.com/embed/track/{id}" />`. If no track, render a link to `https://open.spotify.com/search/{band}`.

### Refresh

- pg_cron job runs `/api/public/cron/refresh` daily at 6am PT.
- Manual refresh isn't exposed in v1 (keeps surface area small).

### What you'll need to provide

- A Spotify developer app — I'll walk you through creating one at developer.spotify.com (5 min, free) and request the client ID + secret via Lovable's secret tool.
- Lovable Cloud will be enabled for the database, cron, and secret storage.

### Tech notes

- Scraper: native `fetch` + a small regex/cheerio parser. Foopee's HTML has been stable for decades.
- "This week" = today through today+6. Foopee paginates by week so we may need to fetch 1–2 pages depending on where the week boundary lands.
- Rate limiting: Spotify allows plenty for this volume; we cache band → track for 30 days.
- Embeds are lazy-loaded (only render iframe when card is in viewport) to keep the page fast.

### Out of scope for v1

- Search by artist
- User favorites / login
- Multiple weeks / calendar view
- Push notifications

These are easy follow-ups once v1 ships.
