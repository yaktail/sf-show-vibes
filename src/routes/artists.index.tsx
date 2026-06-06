import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { getUpcomingArtists, type ArtistListItem } from "@/lib/artist.functions";
import { SITE_URL } from "@/lib/seo";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/artists/")({
  component: ArtistsIndex,
  loader: async (): Promise<ArtistListItem[]> => {
    try {
      return await getUpcomingArtists();
    } catch (err) {
      console.error("artists index loader failed:", err);
      return [];
    }
  },
  head: () => ({
    meta: [
      { title: "Artists Playing San Francisco & the Bay Area — Previews & Tickets" },
      {
        name: "description",
        content:
          "Every artist with an upcoming live show in San Francisco and the Bay Area. Preview the music with one tap and find tickets.",
      },
      { property: "og:title", content: "Artists Playing the SF Bay Area" },
      {
        property: "og:description",
        content: "Preview the music and find tickets for every artist playing the Bay Area soon.",
      },
      { property: "og:url", content: `${SITE_URL}/artists` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/artists` }],
  }),
});

function nextDateLabel(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function ArtistsIndex() {
  const artists = Route.useLoaderData();
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return artists;
    return artists.filter((a) => a.name.toLowerCase().includes(needle));
  }, [artists, q]);

  return (
    <div className="min-h-screen">
      <header className="border-b border-border">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> Back to the schedule
          </Link>
          <h1 className="mt-2 font-display text-2xl font-semibold text-foreground sm:text-4xl">
            Artists Playing the <span className="italic text-primary">Bay Area</span>
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">
            Everyone with an upcoming San Francisco Bay Area show. Tap an artist to preview their
            music and find tickets.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center gap-3">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search artists…"
            aria-label="Search artists"
            className="w-full max-w-md rounded-full border border-border bg-background/40 px-4 py-2 text-sm text-foreground outline-none focus:border-primary"
          />
          <span className="shrink-0 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{filtered.length}</span> artists
          </span>
        </div>

        {filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {artists.length === 0 ? "No upcoming artists loaded yet." : `No artists match "${q}".`}
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((a) => (
              <Link
                key={a.slug}
                to="/artists/$slug"
                params={{ slug: a.slug }}
                className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-card/40 px-3 py-2 text-sm transition hover:border-primary/50 hover:bg-card/70"
              >
                <span className="min-w-0 truncate text-foreground">{a.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {a.showCount > 1 ? `${a.showCount} shows` : nextDateLabel(a.nextDate)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
