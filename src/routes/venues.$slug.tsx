import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, MapPin, Users, Ticket, Calendar } from "lucide-react";
import { getVenueBySlug, venueFaqs, venueImage, type Venue } from "@/lib/venues";
import {
  getVenueShows,
  getDirectoryVenue,
  type VenueShow,
  type DirectoryVenue,
} from "@/lib/venue.functions";
import { REGION_LABEL, artistSlug } from "@/lib/venue-format";
import { SITE_URL } from "@/lib/seo";

type CuratedData = { kind: "curated"; venue: Venue; shows: VenueShow[] };
type BasicData = { kind: "basic"; basic: DirectoryVenue; shows: VenueShow[] };
type LoaderData = CuratedData | BasicData;

export const Route = createFileRoute("/venues/$slug")({
  component: VenuePage,
  loader: async ({ params }): Promise<LoaderData> => {
    const curated = getVenueBySlug(params.slug);
    if (curated) {
      let shows: VenueShow[] = [];
      try {
        shows = await getVenueShows({ data: curated.matchKeys });
      } catch (err) {
        console.error(`venue shows load failed for ${params.slug}:`, err);
      }
      return { kind: "curated", venue: curated, shows };
    }

    // Long-tail venue from the live feed (no curated guide). 404 if it isn't
    // currently in the schedule (or if the feed lookup fails — better a 404
    // than a 500 error page for these low-priority pages).
    let basic: DirectoryVenue | null = null;
    try {
      basic = await getDirectoryVenue({ data: params.slug });
    } catch (err) {
      console.error(`directory lookup failed for ${params.slug}:`, err);
    }
    if (!basic) throw notFound();
    let shows: VenueShow[] = [];
    try {
      shows = await getVenueShows({ data: [basic.key] });
    } catch (err) {
      console.error(`directory venue shows load failed for ${params.slug}:`, err);
    }
    return { kind: "basic", basic, shows };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    if (loaderData.kind === "curated") {
      const v = loaderData.venue;
      const title = `${v.name} — Seating, ADA Access, Set Times & Tickets | SF Venue Guide`;
      const description = `${v.name} in ${v.neighborhood}, ${v.city}: wheelchair/ADA access, seating vs. standing, all-ages policy, when headliners go on, box office hours, parking, and more.`;
      const img = venueImage(v.slug);
      const meta = [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: `${v.name} — SF Venue Guide` },
        { property: "og:description", content: description },
        { property: "og:url", content: `${SITE_URL}/venues/${v.slug}` },
        { property: "og:type", content: "website" },
      ];
      if (img) {
        meta.push(
          { property: "og:image", content: `${SITE_URL}${img.src}` },
          { name: "twitter:card", content: "summary_large_image" },
          { name: "twitter:image", content: `${SITE_URL}${img.src}` },
        );
      }
      return { meta, links: [{ rel: "canonical", href: `${SITE_URL}/venues/${v.slug}` }] };
    }
    const b = loaderData.basic;
    const title = `${b.name} — Upcoming Shows & Tickets | ${REGION_LABEL[b.region]} Venue`;
    const description = `Upcoming live music shows at ${b.name} (${REGION_LABEL[b.region]}). See who's playing and find tickets.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: `${b.name} — Upcoming Shows` },
        { property: "og:description", content: description },
        { property: "og:url", content: `${SITE_URL}/venues/${b.slug}` },
        { property: "og:type", content: "website" },
      ],
      links: [{ rel: "canonical", href: `${SITE_URL}/venues/${b.slug}` }],
    };
  },
});

function streetAddress(address: string): string {
  return address.split(",")[0]?.trim() ?? address;
}

function parseCapacity(capacity: string | null): number | undefined {
  if (!capacity) return undefined;
  const m = capacity.replace(/,/g, "").match(/\d+/);
  return m ? Number(m[0]) : undefined;
}

function curatedJsonLd(v: Venue) {
  const cap = parseCapacity(v.capacity);
  const musicVenue: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "MusicVenue",
    name: v.name,
    url: `${SITE_URL}/venues/${v.slug}`,
    sameAs: v.website,
    publicAccess: true,
    address: {
      "@type": "PostalAddress",
      streetAddress: streetAddress(v.address),
      addressLocality: v.city,
      addressRegion: "CA",
      addressCountry: "US",
    },
  };
  if (cap) musicVenue.maximumAttendeeCapacity = cap;

  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: venueFaqs(v).map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return [musicVenue, faqPage, breadcrumb(v.name, v.slug)];
}

function basicJsonLd(b: DirectoryVenue) {
  const musicVenue = {
    "@context": "https://schema.org",
    "@type": "MusicVenue",
    name: b.name,
    url: `${SITE_URL}/venues/${b.slug}`,
    areaServed: REGION_LABEL[b.region] + ", California",
    address: { "@type": "PostalAddress", addressRegion: "CA", addressCountry: "US" },
  };
  return [musicVenue, breadcrumb(b.name, b.slug)];
}

function breadcrumb(name: string, slug: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Venues", item: `${SITE_URL}/venues` },
      { "@type": "ListItem", position: 3, name, item: `${SITE_URL}/venues/${slug}` },
    ],
  };
}

function formatShowDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function ticketSearchUrl(venueName: string, show: VenueShow): string {
  const headliner = show.bands[0] ?? "";
  const q = `${headliner} ${venueName} ${show.show_date} tickets`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

function FactPill({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card/60 px-3 py-1 text-xs text-muted-foreground">
      {icon}
      {children}
    </span>
  );
}

function UpcomingShows({ venueName, shows }: { venueName: string; shows: VenueShow[] }) {
  if (shows.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border/60 bg-card/30 p-5 text-sm text-muted-foreground">
        No upcoming shows listed right now. Check the{" "}
        <Link to="/" className="text-primary hover:underline">
          full schedule
        </Link>
        .
      </p>
    );
  }
  return (
    <ul className="divide-y divide-border/40 overflow-hidden rounded-xl border border-border/40">
      {shows.map((s) => (
        <li key={s.id} className="flex items-center gap-3 p-3 text-sm">
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" /> {formatShowDate(s.show_date)}
          </span>
          <span className="min-w-0 flex-1 truncate text-foreground">
            {s.bands[0] ? (
              <Link
                to="/artists/$slug"
                params={{ slug: artistSlug(s.bands[0]) }}
                className="font-semibold hover:text-primary hover:underline"
              >
                {s.bands[0]}
              </Link>
            ) : (
              <span className="font-semibold">TBA</span>
            )}
            {s.bands.length > 1 && (
              <span className="text-muted-foreground"> · {s.bands.slice(1).join(", ")}</span>
            )}
          </span>
          {s.show_time && (
            <span className="shrink-0 font-mono text-xs text-muted-foreground">{s.show_time}</span>
          )}
          <a
            href={ticketSearchUrl(venueName, s)}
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
  );
}

function VenuePage() {
  const data = Route.useLoaderData();
  return data.kind === "curated" ? (
    <CuratedVenue venue={data.venue} shows={data.shows} />
  ) : (
    <BasicVenue basic={data.basic} shows={data.shows} />
  );
}

function BasicVenue({ basic, shows }: { basic: DirectoryVenue; shows: VenueShow[] }) {
  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(basicJsonLd(basic)) }}
      />
      <header className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
          <Link
            to="/venues"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> All venues
          </Link>
          <h1 className="mt-2 font-display text-2xl font-semibold text-foreground sm:text-4xl">
            {basic.name}
          </h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <FactPill icon={<MapPin className="h-3 w-3" />}>{REGION_LABEL[basic.region]}</FactPill>
            <a
              href={basic.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card/60 px-3 py-1 text-xs text-foreground transition hover:border-primary hover:text-primary"
            >
              <ExternalLink className="h-3 w-3" />
              {basic.hasOfficialSite ? "Official site" : "Find this venue"}
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <h2 className="mb-3 font-display text-xl font-semibold text-foreground">
          Upcoming shows at {basic.name}
        </h2>
        <UpcomingShows venueName={basic.name} shows={shows} />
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
          . A detailed guide for this venue is on the way.
        </footer>
      </main>
    </div>
  );
}

function CuratedVenue({ venue, shows }: { venue: Venue; shows: VenueShow[] }) {
  const faqs = venueFaqs(venue);
  const img = venueImage(venue.slug);

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(curatedJsonLd(venue)) }}
      />

      {img && (
        <div className="relative h-44 w-full overflow-hidden border-b border-border sm:h-64">
          <img
            src={img.src}
            alt={`${venue.name}, ${venue.neighborhood}`}
            className="h-full w-full object-cover"
            width={1280}
          />
          <a
            href={img.source}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="absolute bottom-0 right-0 bg-black/45 px-1.5 py-0.5 text-[10px] text-white/80 backdrop-blur-sm hover:text-white"
            title="Photo source on Wikimedia Commons"
          >
            Photo: {img.credit} · {img.license}
          </a>
        </div>
      )}

      <header className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
          <nav
            className="flex items-center gap-1 text-xs text-muted-foreground"
            aria-label="Breadcrumb"
          >
            <Link to="/venues" className="inline-flex items-center gap-1 hover:text-foreground">
              <ArrowLeft className="h-3 w-3" /> All venues
            </Link>
          </nav>
          <h1 className="mt-2 font-display text-2xl font-semibold text-foreground sm:text-4xl">
            {venue.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{venue.blurb}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            <FactPill icon={<MapPin className="h-3 w-3" />}>{venue.neighborhood}</FactPill>
            {venue.capacity && (
              <FactPill icon={<Users className="h-3 w-3" />}>{venue.capacity}</FactPill>
            )}
            <FactPill icon={<Ticket className="h-3 w-3" />}>{venue.agePolicyShort}</FactPill>
            <a
              href={venue.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card/60 px-3 py-1 text-xs text-foreground transition hover:border-primary hover:text-primary"
            >
              <ExternalLink className="h-3 w-3" /> Official site
            </a>
          </div>

          <p className="mt-3 text-xs text-muted-foreground">{venue.address}</p>

          {venue.notice && (
            <p className="mt-4 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-foreground">
              {venue.notice}
            </p>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <section className="mb-10">
          <h2 className="mb-3 font-display text-xl font-semibold text-foreground">
            Upcoming shows at {venue.name}
          </h2>
          <UpcomingShows venueName={venue.name} shows={shows} />
        </section>

        {/* Native <details> keeps answers in the DOM (crawlable) while staying
            collapsible. */}
        <section className="mb-10">
          <h2 className="mb-3 font-display text-xl font-semibold text-foreground">
            {venue.name} — know before you go
          </h2>
          <div className="overflow-hidden rounded-xl border border-border/40">
            {faqs.map((f, i) => (
              <details
                key={f.q}
                open={i === 0}
                className="group border-b border-border/40 last:border-b-0"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-medium text-foreground hover:bg-card/60">
                  {f.q}
                  <span className="text-muted-foreground transition group-open:rotate-45">+</span>
                </summary>
                <p className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <footer className="border-t border-border/40 pt-5 text-xs text-muted-foreground">
          <p>
            Last verified{" "}
            <time dateTime={venue.lastVerified}>
              {new Date(venue.lastVerified + "T00:00:00").toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
            . Policies change — always confirm with the venue's own event page before you go.
          </p>
          <p className="mt-2">
            Sources:{" "}
            {venue.sources.map((src, i) => (
              <span key={src}>
                {i > 0 && " · "}
                <a
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="underline-offset-2 hover:text-foreground hover:underline"
                >
                  {new URL(src).hostname.replace(/^www\./, "")}
                </a>
              </span>
            ))}
          </p>
        </footer>
      </main>
    </div>
  );
}
