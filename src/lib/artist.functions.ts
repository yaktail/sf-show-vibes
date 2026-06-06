import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { scheduleStartDate } from "@/lib/schedule-window";
import { artistSlug, displayVenueName, venueKey, venueSlug } from "@/lib/venue-format";
import { venueSlugForKey } from "@/lib/venues";

export type ArtistShow = {
  id: string;
  show_date: string;
  venueName: string;
  venueSlug: string;
  bands: string[];
  show_time: string | null;
};

export type ArtistData = {
  name: string;
  slug: string;
  storeUrl: string | null;
  previewUrls: string[];
  artworkUrl: string | null;
  shows: ArtistShow[];
};

export type ArtistListItem = {
  name: string;
  slug: string;
  showCount: number;
  nextDate: string | null;
};

// Map a venue string to its venue-page slug (curated guide slug if there is
// one, otherwise the auto directory slug).
function venuePageSlug(venue: string): string {
  return venueSlugForKey(venueKey(venue)) ?? venueSlug(venue);
}

// Every distinct band appearing in upcoming shows. Drives the /artists index
// and sitemap. Cheap — only touches the shows table.
export async function listUpcomingArtists(): Promise<ArtistListItem[]> {
  const today = scheduleStartDate();
  const { data, error } = await supabaseAdmin
    .from("shows")
    .select("bands, show_date")
    .gte("show_date", today);
  if (error) throw error;

  const byName = new Map<string, { count: number; next: string }>();
  for (const r of data ?? []) {
    for (const raw of r.bands ?? []) {
      const name = raw.trim();
      if (!name) continue;
      const e = byName.get(name);
      if (!e) byName.set(name, { count: 1, next: r.show_date });
      else {
        e.count += 1;
        if (r.show_date < e.next) e.next = r.show_date;
      }
    }
  }

  return Array.from(byName.entries())
    .map(([name, e]) => ({
      name,
      slug: artistSlug(name),
      showCount: e.count,
      nextDate: e.next,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export const getUpcomingArtists = createServerFn({ method: "GET" }).handler(
  async (): Promise<ArtistListItem[]> => listUpcomingArtists(),
);

// One artist by slug: their upcoming Bay Area shows plus preview/artwork/Apple
// Music link. Returns null if no upcoming show matches the slug.
export const getArtist = createServerFn({ method: "GET" })
  .inputValidator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<ArtistData | null> => {
    const today = scheduleStartDate();
    const { data: rows, error } = await supabaseAdmin
      .from("shows")
      .select("id, show_date, venue, bands, show_time")
      .gte("show_date", today)
      .order("show_date", { ascending: true });
    if (error) throw error;

    let name: string | null = null;
    const shows: ArtistShow[] = [];
    for (const r of rows ?? []) {
      const match = (r.bands ?? []).find((b) => artistSlug(b) === slug);
      if (!match) continue;
      if (!name) name = match;
      shows.push({
        id: r.id,
        show_date: r.show_date,
        venueName: displayVenueName(r.venue),
        venueSlug: venuePageSlug(r.venue),
        bands: r.bands ?? [],
        show_time: r.show_time,
      });
    }
    if (!name) return null;

    const { data: track } = await supabaseAdmin
      .from("band_tracks")
      .select("store_url, preview_urls, artwork_url")
      .eq("band_name", name)
      .maybeSingle();

    return {
      name,
      slug,
      storeUrl: track?.store_url ?? null,
      previewUrls: track?.preview_urls ?? [],
      artworkUrl: track?.artwork_url ?? null,
      shows,
    };
  });
