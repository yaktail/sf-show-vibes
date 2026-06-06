import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { VENUES } from "@/lib/venues";
import { getAllVenues, type DirectoryVenue } from "@/lib/venue.functions";
import { REGION_LABEL, type VenueRegion } from "@/lib/venue-format";
import { SITE_URL } from "@/lib/seo";
import { ArrowLeft, MapPin, Users } from "lucide-react";

export const Route = createFileRoute("/venues/")({
  component: VenuesIndex,
  // The curated guides are static; the long-tail directory comes from the live
  // feed. Degrade to just the curated guides if the DB call fails.
  loader: async (): Promise<DirectoryVenue[]> => {
    try {
      return await getAllVenues();
    } catch (err) {
      console.error("venues index loader failed:", err);
      return [];
    }
  },
  head: () => ({
    meta: [
      { title: "SF & Bay Area Music Venues Guide — Seating, ADA, Set Times & Box Office" },
      {
        name: "description",
        content:
          "A practical guide to San Francisco and Bay Area live music venues: wheelchair/ADA access, seating vs. standing, all-ages policies, set times, box office hours, and how to avoid ticket fees.",
      },
      { property: "og:title", content: "SF & Bay Area Music Venues Guide" },
      {
        property: "og:description",
        content:
          "ADA access, seating, all-ages policies, set times, and box office details for SF Bay Area live music venues.",
      },
      { property: "og:url", content: `${SITE_URL}/venues` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/venues` }],
  }),
});

function venuesListJsonLd(directory: DirectoryVenue[]) {
  const items = [
    ...VENUES.map((v) => ({ slug: v.slug, name: v.name })),
    ...directory.map((d) => ({ slug: d.slug, name: d.name })),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "San Francisco Bay Area Music Venues",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/venues/${it.slug}`,
      name: it.name,
    })),
  };
}

const REGION_ORDER: VenueRegion[] = ["sf", "eastbay", "other"];

function VenuesIndex() {
  const directory = Route.useLoaderData();
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();

  const curated = useMemo(() => {
    if (!needle) return VENUES;
    return VENUES.filter((v) =>
      [v.name, v.neighborhood, v.agePolicyShort, v.blurb].some((s) =>
        s.toLowerCase().includes(needle),
      ),
    );
  }, [needle]);

  const directoryByRegion = useMemo(() => {
    const filtered = needle
      ? directory.filter((d) =>
          [d.name, REGION_LABEL[d.region]].some((s) => s.toLowerCase().includes(needle)),
        )
      : directory;
    const groups: Record<VenueRegion, DirectoryVenue[]> = { sf: [], eastbay: [], other: [] };
    for (const d of filtered) groups[d.region].push(d);
    return groups;
  }, [directory, needle]);

  const directoryCount = REGION_ORDER.reduce((n, r) => n + directoryByRegion[r].length, 0);

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(venuesListJsonLd(directory)) }}
      />
      <header className="border-b border-border">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> Back to the schedule
          </Link>
          <h1 className="mt-2 font-display text-2xl font-semibold text-foreground sm:text-4xl">
            SF &amp; Bay Area <span className="italic text-primary">Music Venues</span>
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">
            The practical stuff venue websites bury: wheelchair/ADA access, whether you'll get a
            seat, all-ages rules, when headliners actually go on, and how to skip ticket fees at the
            box office. In-depth guides plus every venue with upcoming shows.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter venues by name or neighborhood…"
            aria-label="Filter venues"
            className="w-full max-w-md rounded-full border border-border bg-background/40 px-4 py-2 text-sm text-foreground outline-none focus:border-primary"
          />
        </div>

        {/* Curated in-depth guides */}
        {curated.length > 0 && (
          <section className="mb-12">
            <h2 className="mb-4 font-display text-lg font-semibold text-foreground">
              In-depth venue guides
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {curated.map((v) => (
                <Link
                  key={v.slug}
                  to="/venues/$slug"
                  params={{ slug: v.slug }}
                  className="group rounded-2xl border border-border bg-card p-5 transition hover:border-primary/50"
                >
                  <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary">
                    {v.name}
                  </h3>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {v.neighborhood}
                    </span>
                    {v.capacity && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3" /> {v.capacity}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{v.blurb}</p>
                  <span className="mt-3 inline-block text-xs font-medium text-primary">
                    {v.agePolicyShort}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Full directory of every other venue currently in the feed */}
        {directoryCount > 0 && (
          <section>
            <h2 className="mb-1 font-display text-lg font-semibold text-foreground">
              All Bay Area venues with upcoming shows
            </h2>
            <p className="mb-4 text-xs text-muted-foreground">
              Every other venue currently on the schedule. Detailed guides are rolling out.
            </p>
            {REGION_ORDER.map((region) =>
              directoryByRegion[region].length === 0 ? null : (
                <div key={region} className="mb-6">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    {REGION_LABEL[region]}
                  </h3>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {directoryByRegion[region].map((d) => (
                      <Link
                        key={d.slug}
                        to="/venues/$slug"
                        params={{ slug: d.slug }}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-card/40 px-3 py-2 text-sm transition hover:border-primary/50 hover:bg-card/70"
                      >
                        <span className="min-w-0 truncate text-foreground">{d.name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {d.showCount} {d.showCount === 1 ? "show" : "shows"}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ),
            )}
          </section>
        )}

        {curated.length === 0 && directoryCount === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">No venues match "{q}".</p>
        )}

        <footer className="mt-16 border-t border-border/40 pt-6 text-center text-xs text-muted-foreground">
          In-depth guides are compiled from official venue sites and verified periodically. The
          directory is drawn from the live schedule (foopee.com). Always check the venue's own event
          page too.
        </footer>
      </main>
    </div>
  );
}
