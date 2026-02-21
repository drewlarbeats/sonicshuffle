/**
 * services/spotifyToken.js
 * ─────────────────────────
 * Manages a cached Spotify Client Credentials token.
 * Automatically refreshes 60 seconds before expiry.
 *
 * Uses only env vars — no secrets are ever hard-coded.
 */

let cache = { token: null, expiresAt: 0 };

/**
 * Returns a valid Spotify access token, fetching a new one if needed.
 * @returns {Promise<string>} Bearer token
 */
export async function getToken() {
  const now = Date.now();

  // Return cached token if still valid
  if (cache.token && now < cache.expiresAt) {
    return cache.token;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET. " +
        "Add them to Replit Secrets or your .env file."
    );
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64"
  );

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Spotify auth failed [${res.status}]: ${body}`);
  }

  const data = await res.json();

  // Cache token with a 60-second safety buffer
  cache = {
    token: data.access_token,
    expiresAt: now + (data.expires_in - 60) * 1000,
  };

  console.log("🔑  Spotify token refreshed.");
  return cache.token;
}

/**
 * Returns token metadata (useful for the /api/auth/status endpoint).
 */
export function getTokenStatus() {
  if (!cache.token) return { authenticated: false };

  const secondsRemaining = Math.max(
    0,
    Math.floor((cache.expiresAt - Date.now()) / 1000)
  );

  return {
    authenticated: secondsRemaining > 0,
    expiresInSeconds: secondsRemaining,
    expiresAt: new Date(cache.expiresAt).toISOString(),
  };
}
