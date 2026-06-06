-- Artist artwork for artist pages. The iTunes Search API returns an
-- artworkUrl we weren't capturing; store it so artist pages can show a hero
-- image and per-artist og:image. Existing rows backfill gradually as the cron
-- re-enriches any row missing artwork_url.

ALTER TABLE public.band_tracks
  ADD COLUMN IF NOT EXISTS artwork_url text;
