import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { isCuratedKey } from "@/lib/venues";
import { scheduleStartDate } from "@/lib/schedule-window";
import {
  venueKey,
  venueSlug,
  displayVenueName,
  venueRegion,
  venueWebUrl,
  hasOfficialSite,
  type VenueRegion,
} from "@/lib/venue-format";

export type VenueShow = {
  id: string;
  show_date: string;
  bands: string[];
  show_time: string | null;
  price: string | null;
  age: string | null;
};

export type DirectoryVenue = {
  key: string;
  slug: string;
  name: string;
  region: VenueRegion;
  website: string;
  hasOfficialSite: boolean;
  showCount: number;
  nextDate: string | null;
};

// Upcoming shows at a venue, matched by the venue's normalized match keys.
// The shows table only holds the near-term scraped window, so this naturally
// returns just what's coming up.
export const getVenueShows = createServerFn({ method: "GET" })
  .inputValidator((matchKeys: string[]) => matchKeys)
  .handler(async ({ data: matchKeys }): Promise<VenueShow[]> => {
    const today = scheduleStartDate();
    const { data: rows, error } = await supabaseAdmin
      .from("shows")
      .select("id, show_date, venue, bands, show_time, price, age")
      .gte("show_date", today)
      .order("show_date", { ascending: true });
    if (error) throw error;

    const keys = new Set(matchKeys);
    return (rows ?? [])
      .filter((r) => keys.has(venueKey(r.venue)))
      .map((r) => ({
        id: r.id,
        show_date: r.show_date,
        bands: r.bands ?? [],
        show_time: r.show_time,
        price: r.price,
        age: r.age,
      }));
  });

// All venues currently in the feed that DON'T have a curated guide page — the
// long tail of Bay Area rooms. Each gets a lean auto-generated venue page.
// Plain async fn so server routes (e.g. the sitemap) can call it directly.
export async function listDirectoryVenues(): Promise<DirectoryVenue[]> {
  const today = scheduleStartDate();
  const { data: rows, error } = await supabaseAdmin
    .from("shows")
    .select("venue, show_date")
    .gte("show_date", today);
  if (error) throw error;

  const byKey = new Map<string, { sample: string; count: number; next: string }>();
  for (const r of rows ?? []) {
    const key = venueKey(r.venue);
    if (!key || isCuratedKey(key)) continue; // curated venues have their own pages
    const e = byKey.get(key);
    if (!e) byKey.set(key, { sample: r.venue, count: 1, next: r.show_date });
    else {
      e.count += 1;
      if (r.show_date < e.next) e.next = r.show_date;
    }
  }

  return Array.from(byKey.entries())
    .map(([key, e]) => ({
      key,
      slug: venueSlug(e.sample),
      name: displayVenueName(e.sample),
      region: venueRegion(e.sample),
      website: venueWebUrl(e.sample),
      hasOfficialSite: hasOfficialSite(e.sample),
      showCount: e.count,
      nextDate: e.next,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export const getAllVenues = createServerFn({ method: "GET" }).handler(
  async (): Promise<DirectoryVenue[]> => listDirectoryVenues(),
);

// Resolve an auto-generated directory slug back to its venue (for the
// /venues/$slug page). Returns null if no current feed venue matches.
export const getDirectoryVenue = createServerFn({ method: "GET" })
  .inputValidator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<DirectoryVenue | null> => {
    const all = await listDirectoryVenues();
    return all.find((v) => v.slug === slug) ?? null;
  });
