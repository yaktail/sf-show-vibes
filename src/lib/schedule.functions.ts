import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { runRefresh } from "@/lib/refresh.server";

type TrackRow = {
  spotify_track_id: string | null;
  spotify_url: string | null;
  artist_name: string | null;
  top_track_ids: string[];
};

export type WeekShow = {
  id: string;
  show_date: string;
  venue: string;
  bands: string[];
  show_time: string | null;
  price: string | null;
  age: string | null;
  notes: string | null;
  tracks: Record<string, TrackRow>;
};

export type WeekData = {
  shows: WeekShow[];
  lastUpdated: string | null;
};

const EMPTY_TRACK: TrackRow = {
  spotify_track_id: null,
  spotify_url: null,
  artist_name: null,
  top_track_ids: [],
};

// Read-only. Spotify enrichment runs offline in the cron handler
// (src/lib/cron.server.ts) so page visits never call the API.
export const getThisWeek = createServerFn({ method: "GET" }).handler(async (): Promise<WeekData> => {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const startStr = start.toISOString().slice(0, 10);
  const endStr = end.toISOString().slice(0, 10);

  const { data: shows, error } = await supabaseAdmin
    .from("shows")
    .select("*")
    .gte("show_date", startStr)
    .lte("show_date", endStr)
    .order("show_date", { ascending: true })
    .order("venue", { ascending: true });
  if (error) throw error;

  const bandSet = new Set<string>();
  for (const s of shows ?? []) for (const b of s.bands ?? []) bandSet.add(b);

  let trackMap = new Map<string, TrackRow>();
  if (bandSet.size) {
    const { data: tracks } = await supabaseAdmin
      .from("band_tracks")
      .select("band_name, spotify_track_id, spotify_url, artist_name, top_track_ids")
      .in("band_name", Array.from(bandSet));
    trackMap = new Map(
      (tracks ?? []).map((t) => [
        t.band_name,
        {
          spotify_track_id: t.spotify_track_id,
          spotify_url: t.spotify_url,
          artist_name: t.artist_name,
          top_track_ids: t.top_track_ids ?? [],
        },
      ]),
    );
  }

  const { data: lastRun } = await supabaseAdmin
    .from("scrape_runs")
    .select("finished_at")
    .eq("status", "ok")
    .order("finished_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return {
    shows: (shows ?? []).map((s) => ({
      id: s.id,
      show_date: s.show_date,
      venue: s.venue,
      bands: s.bands ?? [],
      show_time: s.show_time,
      price: s.price,
      age: s.age,
      notes: s.notes,
      tracks: Object.fromEntries(
        (s.bands ?? []).map((b: string) => [b, trackMap.get(b) ?? EMPTY_TRACK]),
      ),
    })),
    lastUpdated: lastRun?.finished_at ?? null,
  };
});

export const triggerRefresh = createServerFn({ method: "POST" }).handler(async () => {
  return runRefresh();
});
