ALTER TABLE public.band_tracks
  ADD COLUMN IF NOT EXISTS artwork_url text;

COMMENT ON COLUMN public.band_tracks.artwork_url IS 'iTunes artwork URL (upscaled to 600x600).';