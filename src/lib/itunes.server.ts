// iTunes Search API client (server-only). No key, no auth, no user account.
//
// Why this exists: the Spotify Web API throttles our client-credentials app at
// resolution time, so bands that ARE on Spotify intermittently get no button.
// iTunes returns `previewUrl` — a direct 30-second .m4a file on Apple's CDN that
// plays in a plain <audio> element. We resolve + cache here at cron time; the
// browser then plays a static file and never touches any API. A throttle on this
// endpoint can therefore never reach the user — already-resolved bands keep
// playing, and unresolved ones simply retry on the next run.
//
// Error contract (mirrors the old spotify.server.ts):
// - 403 (iTunes' rate-limit signal) and network errors are TRANSIENT -> THROW.
//   Callers must NOT cache these as a permanent miss; they retry/back off.
// - An honest 200 with no name-matching artist returns EMPTY (safe to cache).

export class ITunesRateLimitedError extends Error {
  constructor() {
    super("iTunes rate limited (403)");
    this.name = "ITunesRateLimitedError";
  }
}

export type PreviewMatch = {
  artist_name: string | null;
  store_url: string | null;
  preview_urls: string[];
  artwork_url: string | null;
};

const EMPTY: PreviewMatch = {
  artist_name: null,
  store_url: null,
  preview_urls: [],
  artwork_url: null,
};

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

type ITunesSong = {
  wrapperType?: string;
  kind?: string;
  artistName?: string;
  trackName?: string;
  previewUrl?: string;
  trackViewUrl?: string;
  artistViewUrl?: string;
  collectionViewUrl?: string;
  artworkUrl100?: string;
};

// iTunes returns a 100x100 artwork URL; bump it to a larger square for hero
// images by rewriting the size segment (e.g. .../100x100bb.jpg -> 600x600bb).
function upscaleArtwork(url: string | undefined): string | null {
  if (!url) return null;
  return url.replace(/\/\d+x\d+bb\./, "/600x600bb.");
}

// Find the band on iTunes and return up to 8 playable preview URLs, in the
// order iTunes ranks them (≈ relevance/popularity). We keep only songs whose
// artist name matches the band exactly after normalization, to avoid playing a
// different artist's track.
export async function findPreviewsForBand(bandName: string): Promise<PreviewMatch> {
  const target = normalize(bandName);
  const term = encodeURIComponent(bandName);
  const url =
    `https://itunes.apple.com/search?term=${term}` +
    `&entity=song&attribute=artistTerm&limit=25&country=US`;

  // Rotate UA to reduce co-tenant collisions on shared Worker egress IPs that
  // iTunes 403s aggressively. Plain browser-shaped UA strings — no claim of
  // being a real browser, just less obviously a bot than a fixed app UA.
  const UAS = [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
  ];
  const ua = UAS[Math.floor(Math.random() * UAS.length)];

  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        "User-Agent": ua,
        Accept: "application/json, text/javascript, */*; q=0.01",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
  } catch {
    // Network blip — transient, let the caller retry.
    throw new Error("iTunes fetch failed (network)");
  }

  if (res.status === 403 || res.status === 429) throw new ITunesRateLimitedError();
  if (!res.ok) throw new Error(`iTunes search failed [${res.status}]`);

  const data = (await res.json()) as { results?: ITunesSong[] };
  const songs = (data.results ?? []).filter(
    (r) => (r.kind === "song" || r.wrapperType === "track") && r.previewUrl,
  );

  // Exact (normalized) artist match, preserving iTunes' own ordering.
  const matches = songs.filter((s) => normalize(s.artistName ?? "") === target);
  if (!matches.length) return EMPTY; // honest miss — safe to cache

  const seen = new Set<string>();
  const preview_urls: string[] = [];
  for (const m of matches) {
    const u = m.previewUrl!;
    if (seen.has(u)) continue;
    seen.add(u);
    preview_urls.push(u);
    if (preview_urls.length >= 8) break;
  }

  const first = matches[0];
  const store_url =
    first.trackViewUrl ?? first.collectionViewUrl ?? first.artistViewUrl ?? null;

  return {
    artist_name: first.artistName ?? null,
    store_url,
    preview_urls,
    artwork_url: upscaleArtwork(first.artworkUrl100),
  };
}
