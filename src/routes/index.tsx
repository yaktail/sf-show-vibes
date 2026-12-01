import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { getThisWeek, triggerRefresh, type WeekData, type WeekShow } from "@/lib/schedule.functions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Pause, Play, RefreshCw, Sparkles, Ticket } from "lucide-react";
import { useSpotifyPlayer } from "@/components/spotify-player";
import { SITE_URL } from "@/lib/seo";
import { venueSlugForKey } from "@/lib/venues";
import {
  fixVenue,
  venueKey,
  venueSlug,
  artistSlug,
  isSfVenue,
  isEastBayVenue,
} from "@/lib/venue-format";
import { scheduleStartDate, addDays } from "@/lib/schedule-window";

export const Route = createFileRoute("/")({
  component: SchedulePage,
  // SSR the week's shows so the initial HTML is fully crawlable (not an empty
  // client-rendered shell). The component seeds React Query with this data.
  // Degrade gracefully: if the DB call fails, still render the shell (200, not
  // a 500 error page) and let the client query retry/surface the error.
  loader: async (): Promise<WeekData> => {
    try {
      return await getThisWeek();
    } catch (err) {
      console.error("home loader failed, rendering empty shell:", err);
      // TEMP DIAGNOSTIC — surface the real error instead of swallowing it.
      let detail: string;
      try {
        detail = JSON.stringify(err, Object.getOwnPropertyNames(err as object));
      } catch {
        detail = String(err);
      }
      return { shows: [], lastUpdated: `DEBUG: ${detail}` };
    }
  },
  head: () => ({
    meta: [
      { title: "SF Live Music This Week — Preview Every Band" },
      {
        name: "description",
        content:
          "Live music shows happening in San Francisco and the Bay Area this week, with a one-tap song preview for every band. Updated daily from foopee.com.",
      },
      { property: "og:title", content: "SF Live Music This Week — Preview Every Band" },
      {
        property: "og:description",
        content: "Every show in SF this week with a song to preview. Updated daily.",
      },
      { property: "og:url", content: `${SITE_URL}/` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
  }),
});

function formatDateHeading(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

// "Jun 5–11" / "Jun 26 – Jul 2" for the week tabs.
function weekRangeLabel(startStr: string, endStr: string): string {
  const s = new Date(startStr + "T00:00:00");
  const e = new Date(endStr + "T00:00:00");
  const sMonth = s.toLocaleDateString("en-US", { month: "short" });
  const eMonth = e.toLocaleDateString("en-US", { month: "short" });
  return sMonth === eMonth
    ? `${sMonth} ${s.getDate()}–${e.getDate()}`
    : `${sMonth} ${s.getDate()} – ${eMonth} ${e.getDate()}`;
}

// Venues we always pin to the top of each day, in this order.
const PRIORITY_VENUES = [
  "chapel",
  "great american music hall",
  "cafe du nord",
  "independent",
  "bottom of the hill",
  "masonic",
];

function priorityRank(venue: string): number {
  const k = venueKey(venue);
  const i = PRIORITY_VENUES.indexOf(k);
  return i === -1 ? PRIORITY_VENUES.length : i;
}

function ticketSearchUrl(show: WeekShow): string {
  const headliner = show.bands[0] ?? "";
  const venueName = fixVenue(show.venue).replace(/,.*$/, "").trim();
  const q = `${headliner} ${venueName} ${show.show_date} tickets`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

// Pull the city out of a foopee venue string ("Fox Theater, Oakland" -> Oakland).
// SF venues are tagged ", S.F." which we normalize to "San Francisco".
function venueLocality(venue: string): string {
  if (isSfVenue(venue)) return "San Francisco";
  const m = venue.match(/,\s*([^,]+?)\s*$/);
  const city = m?.[1]?.trim();
  if (city && !/^s\.?\s*f\.?$/i.test(city)) return city;
  return "San Francisco";
}

// schema.org MusicEvent markup for each show, rendered as JSON-LD in the SSR'd
// HTML. Makes the page eligible for Google event rich results. Date-only
// startDate avoids publishing wrong times from foopee's free-text time field;
// we can enrich with exact set times once venue data lands (step 2).
function eventsJsonLd(shows: WeekShow[]) {
  return shows.map((s) => {
    const venueName = fixVenue(s.venue).replace(/,.*$/, "").trim();
    const headliner = s.bands[0] ?? venueName;
    const event: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": "MusicEvent",
      name: `${headliner} at ${venueName}`,
      startDate: s.show_date,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: {
        "@type": "MusicVenue",
        name: venueName,
        address: {
          "@type": "PostalAddress",
          addressLocality: venueLocality(s.venue),
          addressRegion: "CA",
          addressCountry: "US",
        },
      },
      performer: s.bands.map((b) => ({ "@type": "MusicGroup", name: b })),
      url: `${SITE_URL}/`,
    };
    if (s.bands.length) {
      event.offers = {
        "@type": "Offer",
        url: ticketSearchUrl(s),
        availability: "https://schema.org/InStock",
      };
    }
    return event;
  });
}

// Link a venue name to its internal venue page — the curated guide slug when we
// have one, otherwise the auto-generated directory slug. Every venue in the
// feed has a page, so this is always an internal link (keeps crawlers on-site).
function VenueHeadingLink({
  venue,
  className,
  children,
}: {
  venue: string;
  className?: string;
  children: React.ReactNode;
}) {
  const slug = venueSlugForKey(venueKey(venue)) ?? venueSlug(venue);
  return (
    <Link to="/venues/$slug" params={{ slug }} className={className}>
      {children}
    </Link>
  );
}

function BandRow({
  band,
  track,
  isHeadliner,
}: {
  band: string;
  track: WeekShow["tracks"][string];
  isHeadliner?: boolean;
}) {
  const { play, pause, resume, currentTrackId, isPlaying } = useSpotifyPlayer();
  const searchLink = `https://music.apple.com/us/search?term=${encodeURIComponent(band)}`;
  const link = track?.store_url ?? searchLink;
  const queue = track?.preview_urls ?? [];
  const hasTrack = queue.length > 0;
  const isCurrent = hasTrack && queue.includes(currentTrackId ?? "");
  const showPause = isCurrent && isPlaying;

  const onPlayClick = () => {
    if (showPause) pause();
    else if (isCurrent) resume();
    else play(queue, band);
  };

  return (
    <div className="group flex items-center gap-2 rounded-lg border border-border/60 bg-card/40 p-2 backdrop-blur-sm transition hover:border-primary/60 hover:bg-card/70">
      {hasTrack ? (
        <button
          type="button"
          onClick={onPlayClick}
          aria-label={showPause ? `Pause ${band}` : `Play ${band}`}
          title={showPause ? `Pause ${band}` : `Play ${band}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:bg-primary/90 cursor-pointer"
        >
          {showPause ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="h-4 w-4 fill-current" />
          )}
        </button>
      ) : (
        <a
          href={searchLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Search ${band} on Apple Music`}
          title="No preview — search Apple Music"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/60 bg-muted/40 text-muted-foreground transition hover:border-primary/60 hover:text-primary"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
      <div className="min-w-0 flex-1">
        <Link
          to="/artists/$slug"
          params={{ slug: artistSlug(band) }}
          className={`block truncate font-medium hover:underline ${
            isHeadliner ? "text-base font-semibold" : "text-sm"
          } ${isCurrent ? "text-primary" : "text-foreground"}`}
        >
          {band}
        </Link>
        {isHeadliner && (
          <span className="text-[10px] uppercase tracking-widest text-primary/80">
            Headliner
          </span>
        )}
      </div>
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

function ShowCard({ show }: { show: WeekShow }) {
  return (
    <article
      className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 transition hover:border-primary/40"
    >
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-lg font-semibold text-foreground">
          <VenueHeadingLink venue={show.venue} className="hover:text-primary hover:underline">
            {fixVenue(show.venue)}
          </VenueHeadingLink>
        </h3>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {show.show_time && (
            <span className="rounded-full bg-muted/60 px-2 py-0.5">{show.show_time}</span>
          )}
          {show.price && (
            <span className="rounded-full bg-muted/60 px-2 py-0.5">{show.price}</span>
          )}
          {show.age && (
            <Badge variant="secondary" className="bg-secondary/20 text-secondary">
              {show.age}
            </Badge>
          )}
          <a
            href={ticketSearchUrl(show)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-background/40 px-2 py-0.5 text-foreground transition hover:border-primary hover:text-primary"
          >
            <Ticket className="h-3 w-3" />
            Get tickets
          </a>
        </div>
      </header>
      {show.notes && (
        <p className="mb-3 text-xs italic text-muted-foreground">{show.notes}</p>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        {show.bands.map((b, i) => (
          <BandRow key={b} band={b} track={show.tracks[b]} isHeadliner={i === 0} />
        ))}
      </div>
    </article>
  );
}

function NewsprintRow({ show }: { show: WeekShow }) {
  const { play, pause, resume, currentTrackId, isPlaying } = useSpotifyPlayer();
  const headliner = show.bands[0] ?? "";
  const track = show.tracks[headliner];
  const queue = track?.preview_urls ?? [];
  const hasTrack = queue.length > 0;
  const isCurrent = hasTrack && queue.includes(currentTrackId ?? "");
  const showPause = isCurrent && isPlaying;

  const onPlayClick = () => {
    if (showPause) pause();
    else if (isCurrent) resume();
    else play(queue, headliner);
  };

  const support = show.bands.slice(1).join(", ");

  return (
    <tr className="border-b border-border/40 align-top hover:bg-card/60">
      <td className="py-1 pr-2 w-7">
        {hasTrack ? (
          <button
            type="button"
            onClick={onPlayClick}
            aria-label={showPause ? `Pause ${headliner}` : `Play ${headliner}`}
            className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:bg-primary/90 cursor-pointer"
          >
            {showPause ? <Pause className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3 fill-current" />}
          </button>
        ) : (
          <a
            href={`https://music.apple.com/us/search?term=${encodeURIComponent(headliner)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Search ${headliner} on Apple Music`}
            className="flex h-6 w-6 items-center justify-center rounded-full border border-border/60 text-muted-foreground hover:text-primary"
          >
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </td>
      <td className="py-1 pr-3 font-mono text-[11px] text-muted-foreground whitespace-nowrap">
        {show.show_time ?? "—"}
      </td>
      <td className="py-1 pr-3 text-sm">
        <span className="inline-flex items-center gap-1.5">
          <Link
            to="/artists/$slug"
            params={{ slug: artistSlug(headliner) }}
            className="font-semibold text-foreground hover:text-primary hover:underline"
          >
            {headliner}
          </Link>
          <a
            href={`https://open.spotify.com/search/${encodeURIComponent(headliner)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${headliner} on Spotify`}
            className="text-muted-foreground hover:text-primary"
            title="Open on Spotify"
          >
            <ExternalLink className="h-3 w-3" />
          </a>
        </span>
        {support && (
          <span className="text-muted-foreground"> · {support}</span>
        )}
        {show.notes && (
          <span className="italic text-muted-foreground"> — {show.notes}</span>
        )}
      </td>
      <td className="py-1 pr-3 text-sm text-muted-foreground whitespace-nowrap">
        <VenueHeadingLink venue={show.venue} className="hover:text-primary hover:underline">
          {fixVenue(show.venue).replace(/,.*$/, "")}
        </VenueHeadingLink>
      </td>
      <td className="py-1 pr-2 text-right font-mono text-[11px] text-muted-foreground whitespace-nowrap">
        {show.price ?? ""}
      </td>
      <td className="py-1 text-right whitespace-nowrap">
        <a
          href={ticketSearchUrl(show)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary"
          aria-label="Get tickets"
        >
          <Ticket className="h-3 w-3" />
        </a>
      </td>
    </tr>
  );
}

function NewsprintTable({ shows }: { shows: WeekShow[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border/40">
      <table className="w-full text-left">
        <tbody>
          {shows.map((s) => (
            <NewsprintRow key={s.id} show={s} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SchedulePage() {
  const initialData = Route.useLoaderData();
  const fetchWeek = useServerFn(getThisWeek);
  const refreshFn = useServerFn(triggerRefresh);
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["this-week"],
    queryFn: () => fetchWeek(),
    initialData,
  });

  const refreshMut = useMutation({
    mutationFn: () => refreshFn(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["this-week"] }),
  });

  const [venueFilter, setVenueFilter] = useState<string>("all");
  const [region, setRegion] = useState<"all" | "sf" | "eastbay">("all");
  const [viewMode, setViewMode] = useState<"cards" | "newsprint">("newsprint");

  const venues = useMemo(() => {
    const set = new Set<string>();
    for (const s of data?.shows ?? []) set.add(s.venue);
    return Array.from(set).sort();
  }, [data]);

  const grouped = useMemo(() => {
    const filtered = (data?.shows ?? []).filter((s) => {
      if (venueFilter !== "all" && s.venue !== venueFilter) return false;
      if (region === "sf" && !isSfVenue(s.venue)) return false;
      if (region === "eastbay" && !isEastBayVenue(s.venue)) return false;
      return true;
    });
    const map = new Map<string, WeekShow[]>();
    for (const s of filtered) {
      if (!map.has(s.show_date)) map.set(s.show_date, []);
      map.get(s.show_date)!.push(s);
    }
    // Sort shows within each day: priority venues first, then alpha.
    for (const [, list] of map) {
      list.sort((a, b) => {
        const pa = priorityRank(a.venue);
        const pb = priorityRank(b.venue);
        if (pa !== pb) return pa - pb;
        return a.venue.localeCompare(b.venue);
      });
    }
    return Array.from(map.entries());
  }, [data, venueFilter, region]);

  // Four week buckets anchored to the Pacific schedule start (matches the
  // server window). Tabs let you step through them one week at a time.
  const weeks = useMemo(() => {
    const start = scheduleStartDate();
    return Array.from({ length: 4 }, (_, i) => {
      const ws = addDays(start, i * 7);
      const we = addDays(start, i * 7 + 6);
      return { start: ws, end: we, label: weekRangeLabel(ws, we) };
    });
  }, []);
  const [weekIndex, setWeekIndex] = useState(0);

  const weekCounts = useMemo(
    () =>
      weeks.map((w) =>
        grouped
          .filter(([d]) => d >= w.start && d <= w.end)
          .reduce((n, [, s]) => n + s.length, 0),
      ),
    [weeks, grouped],
  );
  const activeWeek = weeks[weekIndex];
  const visibleGroups = grouped.filter(([d]) => d >= activeWeek.start && d <= activeWeek.end);
  const shownCount = weekCounts[weekIndex] ?? 0;

  return (
    <div className="min-h-screen">
      {data?.shows?.length ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(eventsJsonLd(data.shows)) }}
        />
      ) : null}
      <header className="border-b border-border">
        <div className="relative mx-auto max-w-5xl px-4 py-6 sm:py-8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[10px] uppercase tracking-widest text-muted-foreground">
                <Sparkles className="h-3 w-3 text-primary" />
                the next four weeks · san francisco bay area
              </div>
              <h1 className="mt-2 font-display text-2xl font-semibold leading-tight text-foreground sm:text-4xl">
                SF Live Music <span className="italic text-primary">This Week</span>
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Four weeks of Bay Area shows — tap a band to preview a track. Sourced from{" "}
                <a
                  href="http://www.foopee.com/punk/the-list/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  foopee.com
                </a>
                {data?.lastUpdated?.startsWith("DEBUG:") ? (
                  <> · {data.lastUpdated}</>
                ) : (
                  data?.lastUpdated && (
                    <> · updated {new Date(data.lastUpdated).toLocaleDateString()}</>
                  )
                )}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <Link
                to="/artists"
                className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary hover:text-primary"
              >
                Artists →
              </Link>
              <Link
                to="/venues"
                className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary hover:text-primary"
              >
                Venue guide →
              </Link>
              <Link
                to="/festivals"
                className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary hover:text-primary"
              >
                Festivals →
              </Link>
              <a
                href="https://barfly.life"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary hover:text-primary"
              >
                Let’s hit the bars →
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {!isLoading && !error && grouped.length > 0 && (
          <div className="mb-4 flex gap-1.5 overflow-x-auto rounded-2xl border border-border/60 bg-card/40 p-1.5 backdrop-blur">
            {weeks.map((w, i) => (
              <button
                key={w.start}
                type="button"
                onClick={() => setWeekIndex(i)}
                aria-pressed={weekIndex === i}
                className={`flex shrink-0 flex-col items-center rounded-xl px-4 py-2 transition ${
                  weekIndex === i
                    ? "bg-primary text-primary-foreground"
                    : weekCounts[i] === 0
                      ? "text-muted-foreground/50 hover:text-muted-foreground"
                      : "text-muted-foreground hover:bg-card/70 hover:text-foreground"
                }`}
              >
                <span className="text-sm font-semibold">
                  {i === 0 ? "This week" : i === 1 ? "Next week" : w.label}
                </span>
                <span
                  className={`text-[11px] ${
                    weekIndex === i ? "text-primary-foreground/80" : "text-muted-foreground"
                  }`}
                >
                  {i < 2 ? `${w.label} · ` : ""}
                  {weekCounts[i]} {weekCounts[i] === 1 ? "show" : "shows"}
                </span>
              </button>
            ))}
          </div>
        )}
        <div className="mb-8 flex flex-wrap items-center gap-3 rounded-2xl border border-border/60 bg-card/40 p-3 backdrop-blur">
          <label className="pl-2 text-sm font-medium text-foreground" htmlFor="venue-filter">
            Venue
          </label>
          <Select value={venueFilter} onValueChange={setVenueFilter}>
            <SelectTrigger id="venue-filter" className="w-[260px] bg-background/40">
              <SelectValue placeholder="All venues" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All venues</SelectItem>
              {venues.map((v) => (
                <SelectItem key={v} value={v}>
                  {fixVenue(v)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{shownCount}</span> shows
          </span>
          <label className="ml-2 pl-2 text-sm font-medium text-foreground" htmlFor="region-filter">
            Area
          </label>
          <Select value={region} onValueChange={(v) => setRegion(v as "all" | "sf" | "eastbay")}>
            <SelectTrigger id="region-filter" className="w-[180px] bg-background/40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Bay Area</SelectItem>
              <SelectItem value="sf">SF shows only</SelectItem>
              <SelectItem value="eastbay">East Bay shows only</SelectItem>
            </SelectContent>
          </Select>
          <div className="ml-auto inline-flex overflow-hidden rounded-full border border-border bg-background/40 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`px-3 py-1.5 transition ${viewMode === "cards" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode("newsprint")}
              className={`px-3 py-1.5 transition ${viewMode === "newsprint" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              Newsprint
            </button>
          </div>
          <Button
            onClick={() => refreshMut.mutate()}
            disabled={refreshMut.isPending}
            size="sm"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshMut.isPending ? "animate-spin" : ""}`} />
            {refreshMut.isPending ? "Refreshing…" : "Refresh"}
          </Button>
        </div>

        {isLoading && (
          <div className="py-16 text-center text-muted-foreground">Loading shows…</div>
        )}
        {error && (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            Couldn't load shows. Try refreshing.
          </div>
        )}
        {!isLoading && !error && grouped.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border/60 bg-card/30 p-10 text-center backdrop-blur">
            <p className="font-display text-lg text-foreground">No shows loaded yet.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Click Refresh above to scrape this week's shows from foopee.com.
            </p>
          </div>
        )}

        {!isLoading && !error && grouped.length > 0 && visibleGroups.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border/60 bg-card/30 p-10 text-center backdrop-blur">
            <p className="font-display text-lg text-foreground">No shows listed for this week yet.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Try another week above, or check back as the schedule fills in.
            </p>
          </div>
        )}

        <div className="space-y-10">
          {visibleGroups.map(([date, shows]) => (
            <section key={date}>
              <h2 className="sticky top-0 z-30 -mx-4 mb-4 flex items-baseline gap-3 border-b border-border/60 bg-background/85 px-4 py-3 font-display text-2xl font-bold backdrop-blur-md">
                <span className="text-foreground">
                  {formatDateHeading(date)}
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  {shows.length} {shows.length === 1 ? "show" : "shows"}
                </span>
              </h2>
              {viewMode === "cards" ? (
                <div className="space-y-4">
                  {shows.map((s) => (
                    <ShowCard key={s.id} show={s} />
                  ))}
                </div>
              ) : (
                <NewsprintTable shows={shows} />
              )}
            </section>
          ))}
        </div>

        <footer className="mt-16 border-t border-border/40 pt-6 text-center text-xs text-muted-foreground">
          Built with love · Data from foopee.com · Previews via Apple Music
        </footer>
      </main>
    </div>
  );
}
