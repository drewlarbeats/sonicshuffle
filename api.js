// src/services/api.js
// ──────────────────────────────────────────────────────────────
// All network calls to the Spotify Antithesis Express backend.
// Change BASE_URL to your deployed Replit URL before shipping.
// ──────────────────────────────────────────────────────────────

// ⚠️  Replace with your Replit URL (e.g. https://antithesis.yourname.repl.co)
export const BASE_URL = "https://YOUR-REPLIT-URL.replit.app";

const DEFAULT_TIMEOUT_MS = 10_000;

/**
 * Thin fetch wrapper with timeout + consistent error shape.
 */
async function request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: { "Content-Type": "application/json", ...options.headers },
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error ?? `HTTP ${res.status}`);
    }

    return data;
  } catch (err) {
    if (err.name === "AbortError") throw new Error("Request timed out.");
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// ── Auth ──────────────────────────────────────────────────────

/**
 * Returns token status without exposing the token itself.
 * { authenticated: bool, expiresInSeconds: number }
 */
export async function getAuthStatus() {
  return request("/api/auth/status");
}

/**
 * Returns all known genre ↔ opposite pairs.
 * { genres: [{ genre, opposite }] }
 */
export async function getSupportedGenres() {
  return request("/api/auth/genres");
}

// ── Search ────────────────────────────────────────────────────

/**
 * Finds "antithesis" tracks for up to 3 genres.
 * @param {string[]} genres  e.g. ["pop", "jazz"]
 * @param {number}   limit   tracks per genre (1-10)
 *
 * Returns:
 * { results: [{ originalInput, antithesisGenre, tracks: [...] }] }
 */
export async function searchAntithesis(genres, limit = 5) {
  const q = new URLSearchParams({
    genres: genres.join(","),
    limit:  String(limit),
  });
  return request(`/api/search/antithesis?${q}`);
}

/**
 * Search tracks directly by genre (no antithesis transform).
 * { genre, tracks: [...] }
 */
export async function searchByGenre(genre, limit = 5) {
  const q = new URLSearchParams({ genre, limit: String(limit) });
  return request(`/api/search/genre?${q}`);
}

// ── Preview ───────────────────────────────────────────────────

/**
 * Full metadata + 30-second previewUrl for a single track.
 * { id, name, artist, previewUrl, albumArt, ... }
 */
export async function getTrackPreview(id) {
  return request(`/api/preview/${encodeURIComponent(id)}`);
}

/**
 * Batch fetch up to 20 tracks at once.
 * { tracks: [{ id, name, ... } | { id, error }] }
 */
export async function batchPreviews(ids) {
  const q = new URLSearchParams({ ids: ids.join(",") });
  return request(`/api/preview?${q}`);
}
