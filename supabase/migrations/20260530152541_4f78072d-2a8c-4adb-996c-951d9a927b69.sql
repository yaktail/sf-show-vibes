ALTER TABLE public.band_tracks
ADD COLUMN preview_urls text[] NOT NULL DEFAULT '{}',
ADD COLUMN store_url text;