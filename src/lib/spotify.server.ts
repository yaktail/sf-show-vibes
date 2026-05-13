// Spotify Web API client using client-credentials flow (server-only, no user login).

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) {
    return cachedToken.token;
  }
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret) throw new Error("SPOTIFY_CLIENT_ID/SPOTIFY_CLIENT_SECRET not configured");

  const basic = Buffer.from(`${id}:${secret}`).toString("base64");
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Spotify token failed [${res.status}]: ${body}`);
  }
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
  return cachedToken.token;
}

export type SpotifyMatch = {
  spotify_track_id: string | null;
  spotify_url: string | null;
  preview_url: string | null;
  artist_name: string | null;
  top_track_ids: string[];
};

const EMPTY: SpotifyMatch = {
  spotify_track_id: null,
  spotify_url: null,
  preview_url: null,
  artist_name: null,
  top_track_ids: [],
};

const SPOTIFY_ID_RE = /^[A-Za-z0-9]{22}$/;

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

async function findViaPublicSpotifyEmbed(bandName: string): Promise<SpotifyMatch | null> {
  const target = normalize(bandName);
  try {
    const q = encodeURIComponent(`${bandName} Spotify artist open.spotify.com`);
    const searchRes = await fetch(`https://duckduckgo.com/html/?q=${q}`, {
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!searchRes.ok) return null;
    const searchHtml = await searchRes.text();
    const artistIds = Array.from(
      new Set(
        Array.from(searchHtml.matchAll(/open\.spotify\.com\/artist\/([A-Za-z0-9]+)/g))
          .map((m) => m[1])
          .filter((id) => SPOTIFY_ID_RE.test(id)),
      ),
    );

    for (const artistId of artistIds.slice(0, 3)) {
      const embedRes = await fetch(`https://open.spotify.com/embed/artist/${artistId}`, {
        headers: { "User-Agent": "Mozilla/5.0" },
      });
      if (!embedRes.ok) continue;
      const embedHtml = await embedRes.text();
      // Verify the embed page is for the band we asked about — DDG can
      // surface unrelated artists when the band name overlaps a song title.
      const nameMatch = embedHtml.match(/"name"\s*:\s*"([^"]+)"/);
      const embedName = nameMatch?.[1];
      if (!embedName || normalize(embedName) !== target) continue;
      const trackIds = Array.from(
        new Set(
          Array.from(embedHtml.matchAll(/spotify:track:([A-Za-z0-9]+)/g))
            .map((m) => m[1])
            .filter((id) => SPOTIFY_ID_RE.test(id)),
        ),
      );
      if (trackIds.length) {
        return {
          spotify_track_id: trackIds[0],
          spotify_url: `https://open.spotify.com/track/${trackIds[0]}`,
          preview_url: null,
          artist_name: embedName,
          top_track_ids: trackIds.slice(0, 10),
        };
      }
    }
  } catch (e) {
    console.error(`public Spotify fallback failed "${bandName}":`, e);
  }
  return null;
}

// Find the band on Spotify (artist search), then return their top tracks.
// We search artists explicitly so we match the band itself, not a track whose
// title happens to contain the band's name.
export class SpotifyRateLimitedError extends Error {
  constructor() {
    super("Spotify rate limited");
    this.name = "SpotifyRateLimitedError";
  }
}

export async function findTopTrackForBand(bandName: string): Promise<SpotifyMatch> {
  let token: string;
  try {
    token = await getAccessToken();
  } catch (e) {
    return (await findViaPublicSpotifyEmbed(bandName)) ?? EMPTY;
  }
  const target = normalize(bandName);

  // 1) Artist search — quoted exact + fuzzy fallback in one call via field filter.
  // limit=50 (the API max) gives low-popularity artists a better chance of
  // surfacing in the result set before we fall back to the DDG scrape.
  const q = encodeURIComponent(`artist:"${bandName}"`);
  const aRes = await fetch(
    `https://api.spotify.com/v1/search?q=${q}&type=artist&limit=50`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!aRes.ok) {
    if (aRes.status === 429) {
      // Try the DDG embed scrape — that path doesn't use our rate-limited token.
      // If it also fails, throw so the caller knows this was transient and
      // doesn't cache an EMPTY row.
      const fallback = await findViaPublicSpotifyEmbed(bandName);
      if (fallback) return fallback;
      throw new SpotifyRateLimitedError();
    }
    return EMPTY;
  }
  const aData = (await aRes.json()) as {
    artists?: { items?: Array<{ id: string; name: string; popularity: number }> };
  };
  let items = aData.artists?.items ?? [];

  // Fallback: plain search if quoted artist filter returned nothing.
  if (!items.length) {
    const q2 = encodeURIComponent(bandName);
    const aRes2 = await fetch(
      `https://api.spotify.com/v1/search?q=${q2}&type=artist&limit=50`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (aRes2.ok) {
      const aData2 = (await aRes2.json()) as typeof aData;
      items = aData2.artists?.items ?? [];
    }
  }
  // If the API didn't return any candidates at all, fall back to the public
  // embed scrape. Low-popularity artists ("Ike Dweck", small local acts)
  // often have a real Spotify profile that the search API just doesn't surface.
  if (!items.length) return (await findViaPublicSpotifyEmbed(bandName)) ?? EMPTY;

  // Take the FIRST artist whose name is an exact (normalized) match —
  // preserving Spotify's own ordering. Same fallback if no exact match: the
  // band may exist on Spotify under the exact normalized name but only show
  // up via a web search rather than the API search ranking.
  const artist = items.find((a) => normalize(a.name) === target);
  if (!artist) return (await findViaPublicSpotifyEmbed(bandName)) ?? EMPTY;

  // 2) Top tracks for that artist. The /top-tracks endpoint is sometimes
  // 403'd for client-credentials apps, so fall back to a track search
  // filtered to this exact artist id.
  type T = { id: string; preview_url: string | null; external_urls: { spotify: string }; artists: Array<{ id: string }> };
  let tracks: T[] = [];

  const tRes = await fetch(
    `https://api.spotify.com/v1/artists/${artist.id}/top-tracks?market=US`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (tRes.status === 429) throw new SpotifyRateLimitedError();
  if (tRes.ok) {
    const tData = (await tRes.json()) as { tracks?: T[] };
    tracks = tData.tracks ?? [];
  }

  if (!tracks.length) {
    // Fallback: search for tracks and keep only ones credited to this artist.
    const sq = encodeURIComponent(`artist:"${artist.name}"`);
    const sRes = await fetch(
      `https://api.spotify.com/v1/search?q=${sq}&type=track&limit=20&market=US`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (sRes.status === 429) throw new SpotifyRateLimitedError();
    if (sRes.ok) {
      const sData = (await sRes.json()) as { tracks?: { items?: T[] } };
      const items = sData.tracks?.items ?? [];
      const seen = new Set<string>();
      tracks = items.filter((t) => {
        if (!t.artists.some((a) => a.id === artist.id)) return false;
        if (seen.has(t.id)) return false;
        seen.add(t.id);
        return true;
      });
    }
  }

  if (!tracks.length) {
    // Artist exists but we couldn't load tracks (likely transient API hiccup).
    // Treat as a soft failure so we retry next run instead of caching EMPTY.
    throw new Error("Spotify tracks unavailable");
  }
  const top = tracks[0];
  return {
    spotify_track_id: top.id,
    spotify_url: top.external_urls.spotify,
    preview_url: top.preview_url,
    artist_name: artist.name,
    top_track_ids: tracks.slice(0, 10).map((t) => t.id),
  };
}
