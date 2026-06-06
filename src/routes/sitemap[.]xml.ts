import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/seo";
import { VENUES } from "@/lib/venues";
import { listDirectoryVenues } from "@/lib/venue.functions";

type Entry = { path: string; changefreq: string; priority: string };

// Static routes + one entry per curated venue guide. The long-tail directory
// venues are appended at request time from the live feed.
const STATIC_ROUTES: Entry[] = [
  { path: "/", changefreq: "daily", priority: "1.0" },
  { path: "/venues", changefreq: "weekly", priority: "0.8" },
  { path: "/festivals", changefreq: "weekly", priority: "0.7" },
  ...VENUES.map((v) => ({
    path: `/venues/${v.slug}`,
    changefreq: "weekly",
    priority: "0.6",
  })),
];

function buildSitemap(routes: Entry[]): string {
  const urls = routes
    .map(
      (r) =>
        `  <url>\n` +
        `    <loc>${SITE_URL}${r.path}</loc>\n` +
        `    <changefreq>${r.changefreq}</changefreq>\n` +
        `    <priority>${r.priority}</priority>\n` +
        `  </url>`,
    )
    .join("\n");
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${urls}\n` +
    `</urlset>\n`
  );
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        let routes = STATIC_ROUTES;
        try {
          const directory = await listDirectoryVenues();
          routes = [
            ...STATIC_ROUTES,
            ...directory.map((d) => ({
              path: `/venues/${d.slug}`,
              changefreq: "weekly",
              priority: "0.5",
            })),
          ];
        } catch (err) {
          console.error("sitemap directory fetch failed, serving static routes:", err);
        }
        return new Response(buildSitemap(routes), {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
