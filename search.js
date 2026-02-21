/**
 * routes/search.js
 * ─────────────────
 * Endpoints:
 *   GET /api/search/antithesis  — Find "opposite" tracks for up to 3 genres
 *   GET /api/search/genre       — Search tracks directly by genre seed
 *
 * Both endpoints authenticate via the shared token cache.
 */

import { Router } from "express";
import { getToken } from "../services/spotifyToken.js";
import { getAntithesis } from "../services/antithesisEngine.js";

const router = Router();

// ── Shared Spotify fetch helper ───────────────────────────────────────────────
async function fetchRecommendations(seedGenre, limit = 5) {
  const token = await getToken();

  const params = new URLSearchParams({
    seed_genres: seedGenre,
    limit: String(limit),
    market: "US",
  });

  const res = await fetch(
    `https://api.spotify.com/v1/recommendations?${params}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Spotify recommendations error [${res.status}]: ${body}`);
  }

  const data = await res.json();

  return (data.tracks ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    artist: t.artists?.[0]?.name ?? "Unknown",
    album: t.album?.name ?? null,
    releaseYear: t.album?.release_date?.slice(0, 4) ?? null,
    previewUrl: t.preview_url ?? null,
    spotifyUrl: t.external_urls?.spotify ?? null,
    albumArt: t.album?.images?.[1]?.url ?? t.album?.images?.[0]?.url ?? null,
    popularity: t.popularity ?? null,
    durationMs: t.duration_ms ?? null,
  }));
}

// ── GET /api/search/antithesis ────────────────────────────────────────────────
/**
 * Query params:
 *   genres   (required) — comma-separated, max 3. e.g. "pop,jazz,rock"
 *   limit    (optional) — tracks per genre, 1–10 (default 5)
 *
 * Response 200:
 * {
 *   results: [
 *     {
 *       originalInput: "pop",
 *       antithesisGenre: "death-metal",
 *       tracks: [ { id, name, artist, album, previewUrl, ... }, ... ]
 *     },
 *     ...
 *   ]
 * }
 */
router.get("/antithesis", async (req, res) => {
  try {
    const { genres, limit = "5" } = req.query;

    if (!genres) {
      return res.status(400).json({
        error: 'Query param "genres" is required.',
        example: "/api/search/antithesis?genres=pop,jazz,rock",
      });
    }

    const parsedLimit = Math.min(10, Math.max(1, parseInt(limit, 10) || 5));

    const inputList = genres
      .split(",")
      .map((g) => g.trim())
      .filter(Boolean)
      .slice(0, 3);

    if (inputList.length === 0) {
      return res.status(400).json({ error: "Provide at least one genre." });
    }

    const results = await Promise.all(
      inputList.map(async (input) => {
        const antithesisGenre = getAntithesis(input);
        const tracks = await fetchRecommendations(antithesisGenre, parsedLimit);
        return { originalInput: input, antithesisGenre, tracks };
      })
    );

    return res.json({ results });
  } catch (err) {
    console.error("[GET /api/search/antithesis]", err.message);
    return res.status(500).json({ error: err.message });
  }
});

// ── GET /api/search/genre ─────────────────────────────────────────────────────
/**
 * Straight genre search — useful for previewing what Spotify returns before
 * applying the antithesis transform.
 *
 * Query params:
 *   genre  (required) — Spotify genre seed
 *   limit  (optional) — 1–10 (default 5)
 *
 * Response 200: { genre, tracks: [...] }
 */
router.get("/genre", async (req, res) => {
  try {
    const { genre, limit = "5" } = req.query;

    if (!genre) {
      return res.status(400).json({
        error: 'Query param "genre" is required.',
        example: "/api/search/genre?genre=jazz",
      });
    }

    const parsedLimit = Math.min(10, Math.max(1, parseInt(limit, 10) || 5));
    const tracks = await fetchRecommendations(genre.trim(), parsedLimit);

    return res.json({ genre, tracks });
  } catch (err) {
    console.error("[GET /api/search/genre]", err.message);
    return res.status(500).json({ error: err.message });
  }
});

export default router;
