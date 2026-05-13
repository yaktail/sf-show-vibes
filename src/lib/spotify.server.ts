// Spotify Web API client using client-credentials flow (server-only, no user login).
//
// Design notes:
// - Single artist search per band (one API call) to minimize rate-limit burn.
// - One backup track-search call ONLY when /top-tracks 403s or returns nothing.
// - Any 429 is treated as transient and THROWN — callers must NOT cache that
//   as a permanent miss. Same for network errors. Only an honest 200-with-no-
//   matching-artist returns EMPTY.

let cachedToken: { token: string; expiresAt: number } | null = null;

export class SpotifyRateLimitedError extends Error {
  constructor() {
    super("Spotify rate limited");
    this.name = "SpotifyRateLimitedError";
  }
}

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
  if (res.status === 429) throw new SpotifyRateLimitedError();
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

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

// Find the band on Spotify (artist search), then return their top tracks.
export async function findTopTrackForBand(bandName: string): Promise<SpotifyMatch> {
  const token = await getAccessToken();
  const target = normalize(bandName);

  // 1) Single artist search. limit=50 (API max) gives low-popularity artists
  // a fair shot at appearing in results.
  const q = encodeURIComponent(`artist:"${bandName}"`);
  const aRes = await fetch(
    `https://api.spotify.com/v1/search?q=${q}&type=artist&limit=50`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (aRes.status === 429) throw new SpotifyRateLimitedError();
  if (!aRes.ok) {
    throw new Error(`Spotify artist search failed [${aRes.status}]`);
  }
  const aData = (await aRes.json()) as {
    artists?: { items?: Array<{ id: string; name: string; popularity: number }> };
  };
  const items = aData.artists?.items ?? [];

  // First exact (normalized) name match — preserving Spotify's own ordering.
  const artist = items.find((a) => normalize(a.name) === target);
  if (!artist) return EMPTY; // honest miss — safe to cache

  // 2) Top tracks for that artist.
  type T = {
    id: string;
    preview_url: string | null;
    external_urls: { spotify: string };
    artists: Array<{ id: string }>;
  };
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
    // Single backup: search tracks filtered by this artist id.
    const sq = encodeURIComponent(`artist:"${artist.name}"`);
    const sRes = await fetch(
      `https://api.spotify.com/v1/search?q=${sq}&type=track&limit=20&market=US`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (sRes.status === 429) throw new SpotifyRateLimitedError();
    if (sRes.ok) {
      const sData = (await sRes.json()) as { tracks?: { items?: T[] } };
      const sItems = sData.tracks?.items ?? [];
      const seen = new Set<string>();
      tracks = sItems.filter((t) => {
        if (!t.artists.some((a) => a.id === artist.id)) return false;
        if (seen.has(t.id)) return false;
        seen.add(t.id);
        return true;
      });
    }
  }

  if (!tracks.length) {
    // Artist exists but no tracks loaded — treat as transient so we retry.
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
