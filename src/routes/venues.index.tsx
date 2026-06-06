import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { VENUES } from "@/lib/venues";
import { SITE_URL } from "@/lib/seo";
import { ArrowLeft, MapPin, Users } from "lucide-react";

export const Route = createFileRoute("/venues/")({
  component: VenuesIndex,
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
          "ADA access, seating, all-ages policies, set times, and box office details for SF's live music venues.",
      },
      { property: "og:url", content: `${SITE_URL}/venues` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/venues` }],
  }),
});

function venuesListJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "San Francisco Music Venues",
    itemListElement: VENUES.map((v, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/venues/${v.slug}`,
      name: v.name,
    })),
  };
}

function VenuesIndex() {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return VENUES;
    return VENUES.filter((v) =>
      [v.name, v.neighborhood, v.agePolicyShort, v.blurb].some((s) =>
        s.toLowerCase().includes(needle),
      ),
    );
  }, [q]);

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(venuesListJsonLd()) }}
      />
      <header className="border-b border-border">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> Back to this week's shows
          </Link>
          <h1 className="mt-2 font-display text-2xl font-semibold text-foreground sm:text-4xl">
            SF &amp; Bay Area <span className="italic text-primary">Music Venues</span>
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">
            The practical stuff venue websites bury: wheelchair/ADA access, whether you'll get a
            seat, all-ages rules, when headliners actually go on, and how to skip ticket fees at the
            box office. San Francisco and East Bay rooms.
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

        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((v) => (
            <Link
              key={v.slug}
              to="/venues/$slug"
              params={{ slug: v.slug }}
              className="group rounded-2xl border border-border bg-card p-5 transition hover:border-primary/50"
            >
              <h2 className="font-display text-lg font-semibold text-foreground group-hover:text-primary">
                {v.name}
              </h2>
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
        {filtered.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">No venues match "{q}".</p>
        )}

        <footer className="mt-16 border-t border-border/40 pt-6 text-center text-xs text-muted-foreground">
          Venue details are compiled from official venue sites and verified periodically. Spot
          something out of date? It changes often — always check the venue's event page too.
        </footer>
      </main>
    </div>
  );
}
