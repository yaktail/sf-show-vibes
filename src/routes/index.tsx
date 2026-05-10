import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { getThisWeek, triggerRefresh, type WeekShow } from "@/lib/schedule.functions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Pause, Play, RefreshCw, Sparkles } from "lucide-react";
import { useSpotifyPlayer } from "@/components/spotify-player";

export const Route = createFileRoute("/")({
  component: SchedulePage,
  head: () => ({
    meta: [
      { title: "SF Live Music This Week" },
      {
        name: "description",
        content:
          "Live music shows happening in San Francisco this week, with a one-tap Spotify play for every band. Updated daily from foopee.com.",
      },
      { property: "og:title", content: "SF Live Music This Week" },
      {
        property: "og:description",
        content: "Every show in SF this week with a song to preview. Updated daily.",
      },
    ],
  }),
});

function formatDateHeading(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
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

// Fix known foopee misspellings.
const VENUE_FIXES: Record<string, string> = {
  "castro theataer": "Castro Theatre",
  "castro theater": "Castro Theatre",
};

function fixVenue(v: string): string {
  // Split off the ", S.F." suffix, normalize the name part, recombine.
  const m = v.match(/^(.*?)(,\s*s\.?\s*f\.?\s*)$/i);
  const name = (m ? m[1] : v).trim();
  const suffix = m ? m[2] : "";
  const fix = VENUE_FIXES[name.toLowerCase()];
  return (fix ?? name) + suffix;
}

function venueKey(v: string): string {
  // Strip ", S.F." / ", SF" suffix and any street address, then lower-case.
  return v
    .toLowerCase()
    .replace(/,.*$/, "")
    .trim();
}

function priorityRank(venue: string): number {
  const k = venueKey(venue);
  const i = PRIORITY_VENUES.indexOf(k);
  return i === -1 ? PRIORITY_VENUES.length : i;
}

function isSfVenue(venue: string): boolean {
  // foopee tags SF venues with ", S.F." / ", S.f." / ", SF" suffix.
  return /,\s*s\.?\s*f\.?\s*$/i.test(venue) || /,\s*s\.?f\.?,/i.test(venue);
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
  const { play, currentTrackId, isPlaying } = useSpotifyPlayer();
  const link =
    track?.spotify_url ?? `https://open.spotify.com/search/${encodeURIComponent(band)}`;
  const queue =
    track?.top_track_ids && track.top_track_ids.length
      ? track.top_track_ids
      : track?.spotify_track_id
        ? [track.spotify_track_id]
        : [];
  const hasTrack = queue.length > 0;
  const isCurrent = hasTrack && queue.includes(currentTrackId ?? "");
  const showPause = isCurrent && isPlaying;

  return (
    <div className="group flex items-center gap-2 rounded-lg border border-border/60 bg-card/40 p-2 backdrop-blur-sm transition hover:border-primary/60 hover:bg-card/70">
      <button
        type="button"
        onClick={() => {
          if (hasTrack) play(queue, band);
        }}
        aria-label={hasTrack ? `Play ${band}` : `${band} — no Spotify match`}
        title={hasTrack ? `Play ${band}` : "No Spotify match"}
        disabled={!hasTrack}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-primary-foreground transition ${
          hasTrack
            ? `${
                isCurrent
                  ? "bg-gradient-to-br from-secondary to-primary"
                  : "bg-gradient-to-br from-primary to-secondary"
              } shadow-[0_0_18px_-4px_var(--primary)] hover:scale-105 cursor-pointer`
            : "bg-muted/60 text-muted-foreground cursor-not-allowed"
        }`}
      >
        {showPause ? (
          <Pause className="h-4 w-4 fill-current" />
        ) : (
          <Play className="h-4 w-4 fill-current" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <span
          className={`block truncate font-medium ${
            isHeadliner ? "text-base font-semibold" : "text-sm"
          } ${isCurrent ? "text-primary" : "text-foreground"}`}
        >
          {band}
        </span>
        {isHeadliner && (
          <span className="text-[10px] uppercase tracking-widest text-primary/80">
            Headliner
          </span>
        )}
      </div>
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:text-foreground"
        aria-label="Open in Spotify"
      >
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}

function ShowCard({ show }: { show: WeekShow }) {
  return (
    <article
      className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/40 p-5 backdrop-blur-md transition hover:border-primary/40 hover:shadow-[0_0_30px_-12px_var(--primary)]"
    >
      <div className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent opacity-0 transition group-hover:opacity-100" />
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-lg font-semibold text-foreground">{show.venue}</h3>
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

function SchedulePage() {
  const fetchWeek = useServerFn(getThisWeek);
  const refreshFn = useServerFn(triggerRefresh);
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["this-week"],
    queryFn: () => fetchWeek(),
  });

  const refreshMut = useMutation({
    mutationFn: () => refreshFn(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["this-week"] }),
  });

  const [venueFilter, setVenueFilter] = useState<string>("all");
  const [sfOnly, setSfOnly] = useState<boolean>(false);

  const venues = useMemo(() => {
    const set = new Set<string>();
    for (const s of data?.shows ?? []) set.add(s.venue);
    return Array.from(set).sort();
  }, [data]);

  const grouped = useMemo(() => {
    const filtered = (data?.shows ?? []).filter((s) => {
      if (venueFilter !== "all" && s.venue !== venueFilter) return false;
      if (sfOnly && !isSfVenue(s.venue)) return false;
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
  }, [data, venueFilter, sfOnly]);

  const totalShows = grouped.reduce((n, [, s]) => n + s.length, 0);

  return (
    <div className="min-h-screen">
      <header className="relative overflow-hidden border-b border-border/40">
        <div className="pointer-events-none absolute inset-0 opacity-60 [background:var(--gradient-hero)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="relative mx-auto max-w-5xl px-4 py-12 sm:py-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-3 py-1 text-xs uppercase tracking-widest text-muted-foreground backdrop-blur">
            <Sparkles className="h-3 w-3 text-primary" />
            this week in san francisco
          </div>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] text-foreground sm:text-6xl">
            SF Live Music{" "}
            <span className="bg-gradient-to-r from-primary via-primary-glow to-secondary bg-clip-text text-transparent">
              This Week
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Every show in San Francisco for the next 7 days. Tap a band to preview a track.
            Sourced from{" "}
            <a
              href="http://www.foopee.com/punk/the-list/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline-offset-4 hover:underline"
            >
              foopee.com
            </a>
            , updated daily.
          </p>
          {data?.lastUpdated && (
            <p className="mt-2 text-xs text-muted-foreground/70">
              Last updated {new Date(data.lastUpdated).toLocaleString()}
            </p>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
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
                  {v}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{totalShows}</span> shows
          </span>
          <label className="ml-2 flex cursor-pointer items-center gap-2 rounded-full border border-border/60 bg-background/40 px-3 py-1.5 text-sm text-foreground transition hover:border-primary/60">
            <input
              type="checkbox"
              checked={sfOnly}
              onChange={(e) => setSfOnly(e.target.checked)}
              className="h-4 w-4 cursor-pointer accent-primary"
            />
            SF shows only
          </label>
          <Button
            onClick={() => refreshMut.mutate()}
            disabled={refreshMut.isPending}
            size="sm"
            className="ml-auto bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:opacity-90"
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

        <div className="space-y-10">
          {grouped.map(([date, shows]) => (
            <section key={date}>
              <h2 className="mb-4 flex items-baseline gap-3 font-display text-2xl font-bold">
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  {formatDateHeading(date)}
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  {shows.length} {shows.length === 1 ? "show" : "shows"}
                </span>
              </h2>
              <div className="space-y-4">
                {shows.map((s) => (
                  <ShowCard key={s.id} show={s} />
                ))}
              </div>
            </section>
          ))}
        </div>

        <footer className="mt-16 border-t border-border/40 pt-6 text-center text-xs text-muted-foreground">
          Built with love · Data from foopee.com · Previews via Spotify
        </footer>
      </main>
    </div>
  );
}
