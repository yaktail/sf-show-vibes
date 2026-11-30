import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getFestivals, getFestivalTracks, type Festival, type TrackInfo } from "@/lib/festivals.functions";
import { useSpotifyPlayer } from "@/components/spotify-player";
import { Pause, Play, ExternalLink, ArrowLeft, MapPin, Calendar } from "lucide-react";
import { SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/festivals")({
  component: FestivalsPage,
  // SSR the festival list so the lineup is in the crawlable HTML. Degrade
  // gracefully so a failure renders the shell rather than a 500 error page.
  loader: async (): Promise<Festival[]> => {
    try {
      return await getFestivals();
    } catch (err) {
      console.error("festivals loader failed, rendering empty shell:", err);
      return [];
    }
  },
  head: () => ({
    meta: [
      { title: "California Music Festivals 2027 — Lineups & Previews" },
      {
        name: "description",
        content:
          "Upcoming California music festivals with dates, locations, full lineups, and a song preview for every band.",
      },
      { property: "og:title", content: "California Music Festivals 2027 — Lineups & Previews" },
      {
        property: "og:description",
        content: "Upcoming California music festivals with dates, locations, and band song previews.",
      },
      { property: "og:url", content: `${SITE_URL}/festivals` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/festivals` }],
  }),
});

// schema.org MusicEvent markup for each festival, rendered as JSON-LD in the
// SSR'd HTML for event rich-result eligibility.
function festivalsJsonLd(festivals: Festival[]) {
  return festivals.map((f) => ({
    "@context": "https://schema.org",
    "@type": "MusicEvent",
    name: f.name,
    // Dates not yet announced: omit startDate/endDate rather than publish a
    // nominal placeholder as fact in structured data.
    ...(f.dateLabel ? {} : { startDate: f.startDate, endDate: f.endDate }),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: f.location },
    performer: f.bands.map((b) => ({ "@type": "MusicGroup", name: b })),
    url: `${SITE_URL}/festivals`,
  }));
}

function fmtRange(a: string, b: string): string {
  const s = new Date(a + "T00:00:00");
  const e = new Date(b + "T00:00:00");
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const sMonth = months[s.getMonth()];
  const eMonth = months[e.getMonth()];
  const year = e.getFullYear();
  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
    if (s.getDate() === e.getDate()) return `${sMonth} ${s.getDate()}, ${year}`;
    return `${sMonth} ${s.getDate()}–${e.getDate()}, ${year}`;
  }
  return `${sMonth} ${s.getDate()} – ${eMonth} ${e.getDate()}, ${year}`;
}

function BandRow({
  band,
  track,
}: {
  band: string;
  track: TrackInfo | undefined;
}) {
  const { play, pause, resume, currentTrackId, isPlaying } = useSpotifyPlayer();
  const queue = track?.preview_urls ?? [];
  const hasTrack = queue.length > 0;
  const isCurrent = hasTrack && queue.includes(currentTrackId ?? "");
  const showPause = isCurrent && isPlaying;
  const searchLink = `https://music.apple.com/us/search?term=${encodeURIComponent(band)}`;
  const link = track?.store_url ?? searchLink;

  const onPlayClick = () => {
    if (showPause) pause();
    else if (isCurrent) resume();
    else play(queue, band);
  };

  return (
    <div className="group flex items-center gap-2 rounded-lg border border-border/60 bg-card/40 p-2 backdrop-blur-sm transition hover:border-primary/60">
      {hasTrack ? (
        <button
          type="button"
          onClick={onPlayClick}
          aria-label={showPause ? `Pause ${band}` : `Play ${band}`}
          title={showPause ? `Pause ${band}` : `Play ${band}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {showPause ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
        </button>
      ) : (
        <a
          href={searchLink}
          target="_blank"
          rel="noopener noreferrer"
          title="Search Apple Music"
          aria-label={`Search ${band} on Apple Music`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/60 bg-muted/40 text-muted-foreground transition hover:border-primary/60 hover:text-primary"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
      <span className={`min-w-0 flex-1 truncate text-sm font-medium ${isCurrent ? "text-primary" : "text-foreground"}`}>
        {band}
      </span>
      {hasTrack && (
        <a
          href={`https://open.spotify.com/search/${encodeURIComponent(band)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:text-foreground"
          aria-label={`Open ${band} on Spotify`}
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
    </div>
  );
}

function FestivalsPage() {
  const initialFestivals = Route.useLoaderData();
  const fn = useServerFn(getFestivals);
  const tracksFn = useServerFn(getFestivalTracks);
  const { data: festivals, isLoading } = useQuery({
    queryKey: ["festivals"],
    queryFn: () => fn(),
    initialData: initialFestivals,
  });
  const { data: trackData } = useQuery({
    queryKey: ["festival-tracks"],
    queryFn: () => tracksFn(),
    enabled: !!festivals?.length,
  });

  const tracks = trackData?.tracks ?? {};

  return (
    <div className="min-h-screen">
      {festivals?.length ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(festivalsJsonLd(festivals)) }}
        />
      ) : null}
      <header className="border-b border-border">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
          <Link to="/" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3 w-3" /> Back to weekly shows
          </Link>
          <h1 className="mt-2 font-display text-2xl font-semibold text-foreground sm:text-4xl">
            California <span className="italic text-primary">Music Festivals</span>
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Upcoming festivals in California.
          </p>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        {isLoading && <div className="py-16 text-center text-muted-foreground">Loading festivals…</div>}
        {!isLoading && festivals && festivals.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border/60 bg-card/30 p-10 text-center">
            <p className="text-foreground">No upcoming festivals.</p>
          </div>
        )}
        <div className="space-y-6 pb-20">
          {festivals?.map((f) => (
            <article key={f.slug} className="rounded-2xl border border-border bg-card p-5">
              <header className="mb-4">
                <h2 className="font-display text-xl font-semibold text-foreground">{f.name}</h2>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {f.dateLabel ?? fmtRange(f.startDate, f.endDate)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {f.location}
                  </span>
                </div>
              </header>
              <div className="grid gap-2 sm:grid-cols-2">
                {f.bands.map((b) => (
                  <BandRow key={b} band={b} track={tracks[b]} />
                ))}
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
