-- Move playback off the Spotify Web API onto direct iTunes preview audio files.
-- preview_urls holds a small queue of playable 30s .m4a URLs (Apple CDN).
-- store_url is the "View on Apple Music" link shown next to the player.
--
-- Existing rows keep their old spotify_* columns (now unused) but default to an
-- empty preview_urls array, so the next cron run re-enriches every band via
-- iTunes. No data wipe needed.

ALTER TABLE public.band_tracks
  ADD COLUMN IF NOT EXISTS preview_urls text[] NOT NULL DEFAULT '{}';

ALTER TABLE public.band_tracks
  ADD COLUMN IF NOT EXISTS store_url text;
