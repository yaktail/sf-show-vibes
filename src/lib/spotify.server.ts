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
};

// Search Spotify for the band and return the top track from the most likely
// match. We use a track search (instead of strict artist matching) so every
// band gets a playable track when Spotify has anything for that name.
export async function findTopTrackForBand(bandName: string): Promise<SpotifyMatch> {
  const token = await getAccessToken();
  const q = encodeURIComponent(bandName);

  const tRes = await fetch(
    `https://api.spotify.com/v1/search?q=${q}&type=track&limit=1&market=US`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!tRes.ok) {
    if (tRes.status === 429) throw new Error("Spotify rate limited");
    return { spotify_track_id: null, spotify_url: null, preview_url: null, artist_name: null };
  }
  const tData = (await tRes.json()) as {
    tracks?: {
      items?: Array<{
        id: string;
        preview_url: string | null;
        external_urls: { spotify: string };
        artists: Array<{ name: string }>;
      }>;
    };
  };
  const top = tData.tracks?.items?.[0];
  if (!top) {
    return { spotify_track_id: null, spotify_url: null, preview_url: null, artist_name: null };
  }
  return {
    spotify_track_id: top.id,
    spotify_url: top.external_urls.spotify,
    preview_url: top.preview_url,
    artist_name: top.artists?.[0]?.name ?? null,
  };
}
