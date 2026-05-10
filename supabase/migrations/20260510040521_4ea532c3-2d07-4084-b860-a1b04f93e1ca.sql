
create table public.shows (
  id uuid primary key default gen_random_uuid(),
  show_date date not null,
  venue text not null,
  bands text[] not null default '{}',
  show_time text,
  price text,
  age text,
  notes text,
  raw_line text,
  source_url text,
  scraped_at timestamptz not null default now()
);
create index shows_show_date_idx on public.shows(show_date);
create index shows_venue_idx on public.shows(venue);

create table public.band_tracks (
  band_name text primary key,
  spotify_track_id text,
  spotify_url text,
  preview_url text,
  artist_name text,
  checked_at timestamptz not null default now()
);

create table public.scrape_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  shows_count integer,
  bands_enriched integer,
  status text not null default 'running',
  error text
);

alter table public.shows enable row level security;
alter table public.band_tracks enable row level security;
alter table public.scrape_runs enable row level security;

create policy "shows are public" on public.shows for select using (true);
create policy "band_tracks are public" on public.band_tracks for select using (true);
create policy "scrape_runs are public" on public.scrape_runs for select using (true);
