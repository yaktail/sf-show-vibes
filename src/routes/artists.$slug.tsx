import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, Pause, Play, Ticket, Calendar } from "lucide-react";
import { getArtist, type ArtistData, type ArtistShow } from "@/lib/artist.functions";
import { useSpotifyPlayer } from "@/components/spotify-player";
import { SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/artists/$slug")({
  component: ArtistPage,
  loader: async ({ params }): Promise<ArtistData> => {
    let artist: ArtistData | null = null;
    try {
      artist = await getArtist({ data: params.slug });
    } catch (err) {
      console.error(`artist load failed for ${params.slug}:`, err);
    }
    if (!artist) throw notFound();
    return artist;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const a = loaderData;
    const title = `${a.name} — Upcoming SF Bay Area Shows & Tickets`;
    const description =
      a.shows.length > 0
        ? `${a.name} is playing ${a.shows.length} upcoming Bay Area ${a.shows.length === 1 ? "show" : "shows"}. See dates, venues, tickets — and preview the music.`
        : `${a.name} — preview the music and see upcoming San Francisco Bay Area shows.`;
    const meta = [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: `${a.name} — SF Bay Area Shows` },
      { property: "og:description", content: description },
      { property: "og:url", content: `${SITE_URL}/artists/${a.slug}` },
      { property: "og:type", content: "website" },
    ];
    if (a.artworkUrl) {
      meta.push(
        { property: "og:image", content: a.artworkUrl },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: a.artworkUrl },
      );
    }
    return { meta, links: [{ rel: "canonical", href: `${SITE_URL}/artists/${a.slug}` }] };
  },
});

function formatShowDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function ticketSearchUrl(artist: string, show: ArtistShow): string {
  const q = `${artist} ${show.venueName} ${show.show_date} tickets`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

function artistJsonLd(a: ArtistData) {
  const musicGroup: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    name: a.name,
    url: `${SITE_URL}/artists/${a.slug}`,
  };
  if (a.storeUrl) musicGroup.sameAs = a.storeUrl;
  if (a.artworkUrl) musicGroup.image = a.artworkUrl;

  const events = a.shows.map((s) => ({
    "@context": "https://schema.org",
    "@type": "MusicEvent",
    name: `${a.name} at ${s.venueName}`,
    startDate: s.show_date,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "MusicVenue",
      name: s.venueName,
      address: { "@type": "PostalAddress", addressRegion: "CA", addressCountry: "US" },
    },
    performer: { "@type": "MusicGroup", name: a.name },
    url: `${SITE_URL}/artists/${a.slug}`,
  }));

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Artists", item: `${SITE_URL}/artists` },
      { "@type": "ListItem", position: 3, name: a.name, item: `${SITE_URL}/artists/${a.slug}` },
    ],
  };

  return [musicGroup, ...events, breadcrumb];
}

function PlayButton({ name, previewUrls }: { name: string; previewUrls: string[] }) {
  const { play, pause, resume, currentTrackId, isPlaying } = useSpotifyPlayer();
  if (previewUrls.length === 0) return null;
  const isCurrent = previewUrls.includes(currentTrackId ?? "");
  const showPause = isCurrent && isPlaying;
  const onClick = () => {
    if (showPause) pause();
    else if (isCurrent) resume();
    else play(previewUrls, name);
  };
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={showPause ? `Pause ${name}` : `Play ${name}`}
      className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
    >
      {showPause ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
      {showPause ? "Pause preview" : "Play a preview"}
    </button>
  );
}

function ArtistPage() {
  const a = Route.useLoaderData();

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(artistJsonLd(a)) }}
      />

      <header className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
          <Link
            to="/artists"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> All artists
          </Link>

          <div className="mt-3 flex items-start gap-4">
            {a.artworkUrl && (
              <img
                src={a.artworkUrl}
                alt={a.name}
                width={112}
                height={112}
                className="h-20 w-20 shrink-0 rounded-xl object-cover sm:h-28 sm:w-28"
              />
            )}
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-semibold text-foreground sm:text-4xl">
                {a.name}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {a.shows.length > 0
                  ? `${a.shows.length} upcoming Bay Area ${a.shows.length === 1 ? "show" : "shows"}`
                  : "No upcoming Bay Area shows right now"}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <PlayButton name={a.name} previewUrls={a.previewUrls} />
                {a.storeUrl && (
                  <a
                    href={a.storeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card/60 px-3 py-2 text-xs text-foreground transition hover:border-primary hover:text-primary"
                  >
                    <ExternalLink className="h-3 w-3" /> Listen on Apple Music
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <h2 className="mb-3 font-display text-xl font-semibold text-foreground">
          {a.name} — upcoming shows
        </h2>
        {a.shows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border/60 bg-card/30 p-5 text-sm text-muted-foreground">
            No upcoming Bay Area shows listed right now. Browse the{" "}
            <Link to="/" className="text-primary hover:underline">
              full schedule
            </Link>
            .
          </p>
        ) : (
          <ul className="divide-y divide-border/40 overflow-hidden rounded-xl border border-border/40">
            {a.shows.map((s) => (
              <li key={s.id} className="flex items-center gap-3 p-3 text-sm">
                <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" /> {formatShowDate(s.show_date)}
                </span>
                <Link
                  to="/venues/$slug"
                  params={{ slug: s.venueSlug }}
                  className="min-w-0 flex-1 truncate font-medium text-foreground hover:text-primary"
                >
                  {s.venueName}
                </Link>
                {s.show_time && (
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {s.show_time}
                  </span>
                )}
                <a
                  href={ticketSearchUrl(a.name, s)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-muted-foreground hover:text-primary"
                  aria-label="Find tickets"
                >
                  <Ticket className="h-3.5 w-3.5" />
                </a>
              </li>
            ))}
          </ul>
        )}

        <footer className="mt-10 border-t border-border/40 pt-5 text-xs text-muted-foreground">
          Show data from{" "}
          <a
            href="http://www.foopee.com/punk/the-list/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground hover:underline"
          >
            foopee.com
          </a>
          . Previews and artwork via Apple Music.
        </footer>
      </main>
    </div>
  );
}
