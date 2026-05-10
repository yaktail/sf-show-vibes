DELETE FROM public.band_tracks
WHERE artist_name IS NOT NULL
  AND lower(regexp_replace(artist_name, '[^a-zA-Z0-9]+', '', 'g'))
    <> lower(regexp_replace(replace(band_name, '&', 'and'), '[^a-zA-Z0-9]+', '', 'g'));