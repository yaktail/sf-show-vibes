import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { getThisWeek, triggerRefresh, type WeekShow } from "@/lib/schedule.functions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Music, RefreshCw } from "lucide-react";

export const Route = createFileRoute("/")({
  component: SchedulePage,
  head: () => ({
    meta: [
      { title: "SF Live Music This Week" },
      {
        name: "description",
        content:
          "Live music shows happening in San Francisco this week, with a Spotify track for every band. Updated daily from foopee.com.",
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

function SpotifyEmbed({ trackId }: { trackId: string }) {
  return (
    <iframe
      title="Spotify preview"
      src={`https://open.spotify.com/embed/track/${trackId}?utm_source=generator&theme=0`}
      width="100%"
      height="80"
      frameBorder={0}
      loading="lazy"
      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
      className="rounded-md"
    />
  );
}

function BandRow({
  band,
  track,
}: {
  band: string;
  track: WeekShow["tracks"][string];
}) {
  const link = track.spotify_url ?? `https://open.spotify.com/search/${encodeURIComponent(band)}`;
  return (
    <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-foreground">{band}</span>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          {track.spotify_track_id ? "open" : "search"}
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
      {track.spotify_track_id ? (
        <SpotifyEmbed trackId={track.spotify_track_id} />
      ) : (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
        >
          <Music className="h-4 w-4" />
          Search "{band}" on Spotify
        </a>
      )}
    </div>
  );
}

function ShowCard({ show }: { show: WeekShow }) {
  return (
    <article className="rounded-lg border border-border bg-background p-4 shadow-sm">
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold text-foreground">{show.venue}</h3>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          {show.show_time && <span>{show.show_time}</span>}
          {show.price && <span>{show.price}</span>}
          {show.age && <Badge variant="secondary">{show.age}</Badge>}
        </div>
      </header>
      {show.notes && (
        <p className="mb-3 text-xs text-muted-foreground">{show.notes}</p>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        {show.bands.map((b) => (
          <BandRow key={b} band={b} track={show.tracks[b]} />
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

  const venues = useMemo(() => {
    const set = new Set<string>();
    for (const s of data?.shows ?? []) set.add(s.venue);
    return Array.from(set).sort();
  }, [data]);

  const grouped = useMemo(() => {
    const filtered = (data?.shows ?? []).filter(
      (s) => venueFilter === "all" || s.venue === venueFilter,
    );
    const map = new Map<string, WeekShow[]>();
    for (const s of filtered) {
      if (!map.has(s.show_date)) map.set(s.show_date, []);
      map.get(s.show_date)!.push(s);
    }
    return Array.from(map.entries());
  }, [data, venueFilter]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto max-w-4xl px-4 py-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            SF Live Music This Week
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Every show in San Francisco for the next 7 days, with a Spotify
            preview for each band. Sourced from{" "}
            <a
              href="http://www.foopee.com/punk/the-list/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              foopee.com
            </a>{" "}
            (Steve Koepke's List). Updated daily.
          </p>
          {data?.lastUpdated && (
            <p className="mt-1 text-xs text-muted-foreground">
              Last updated {new Date(data.lastUpdated).toLocaleString()}
            </p>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6">
        <div className="mb-6 flex items-center gap-3">
          <label className="text-sm font-medium text-foreground" htmlFor="venue-filter">
            Venue
          </label>
          <Select value={venueFilter} onValueChange={setVenueFilter}>
            <SelectTrigger id="venue-filter" className="w-[260px]">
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
          <Button
            onClick={() => refreshMut.mutate()}
            disabled={refreshMut.isPending}
            variant="outline"
            size="sm"
            className="ml-auto"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshMut.isPending ? "animate-spin" : ""}`} />
            {refreshMut.isPending ? "Refreshing…" : "Refresh"}
          </Button>
          <span className="text-sm text-muted-foreground">
            {grouped.reduce((n, [, s]) => n + s.length, 0)} shows
          </span>
        </div>

        {isLoading && (
          <div className="py-16 text-center text-muted-foreground">Loading shows…</div>
        )}
        {error && (
          <div className="rounded-md border border-destructive bg-destructive/10 p-4 text-sm text-destructive">
            Couldn't load shows. Try refreshing.
          </div>
        )}
        {!isLoading && !error && grouped.length === 0 && (
          <div className="rounded-lg border border-dashed border-border p-8 text-center">
            <p className="text-foreground">No shows loaded yet.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Click Refresh above to scrape this week's shows from foopee.com.
            </p>
          </div>
        )}

        <div className="space-y-8">
          {grouped.map(([date, shows]) => (
            <section key={date}>
              <h2 className="mb-3 text-xl font-semibold text-foreground">
                {formatDateHeading(date)}
              </h2>
              <div className="space-y-4">
                {shows.map((s) => (
                  <ShowCard key={s.id} show={s} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
