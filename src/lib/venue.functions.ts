import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type VenueShow = {
  id: string;
  show_date: string;
  bands: string[];
  show_time: string | null;
  price: string | null;
  age: string | null;
};

// Normalize a foopee venue string the same way the schedule does: drop the
// ", S.F."/address suffix and lower-case. Kept local so this server module
// doesn't depend on the route component.
function venueKey(v: string): string {
  return v.toLowerCase().replace(/,.*$/, "").trim();
}

// Upcoming shows at a venue, matched by the venue's normalized match keys.
// The shows table only holds the near-term scraped window, so this naturally
// returns just what's coming up.
export const getVenueShows = createServerFn({ method: "GET" })
  .inputValidator((matchKeys: string[]) => matchKeys)
  .handler(async ({ data: matchKeys }): Promise<VenueShow[]> => {
    const today = new Date().toISOString().slice(0, 10);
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
