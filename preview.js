/**
 * routes/preview.js
 * ──────────────────
 * Endpoints:
 *   GET /api/preview/:id  — Full track details + 30-second preview_url
 *   GET /api/preview/batch — Fetch multiple track previews at once
 */

import { Router } from "express";
import { getToken } from "../services/spotifyToken.js";

const router = Router();

// ── Track ID validation ───────────────────────────────────────────────────────
const TRACK_ID_RE = /^[a-zA-Z0-9]{1,50}$/;

function validateId(id) {
  if (!id || !TRACK_ID_RE.test(id)) {
    throw Object.assign(new Error("Invalid Spotify track ID format."), {
      status: 400,
    });
  }
}

async function fetchTrackById(id, token) {
  const res = await fetch(`https://api.spotify.com/v1/tracks/${id}?market=US`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 404) {
    throw Object.assign(new Error(`Track "${id}" not found on Spotify.`), {
      status: 404,
    });
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Spotify track error [${res.status}]: ${body}`);
  }

  const t = await res.json();

  return {
    id: t.id,
    name: t.name,
    artist: t.artists?.map((a) => a.name).join(", ") ?? "Unknown",
    album: t.album?.name ?? null,
    releaseDate: t.album?.release_date ?? null,
    previewUrl: t.preview_url ?? null,   // null = no 30s clip available
    spotifyUrl: t.external_urls?.spotify ?? null,
    albumArt: {
      large: t.album?.images?.[0]?.url ?? null,
      medium: t.album?.images?.[1]?.url ?? null,
      small: t.album?.images?.[2]?.url ?? null,
    },
    durationMs: t.duration_ms ?? null,
    popularity: t.popularity ?? null,
    explicit: t.explicit ?? false,
    trackNumber: t.track_number ?? null,
    discNumber: t.disc_number ?? null,
    isrc: t.external_ids?.isrc ?? null,
  };
}

// ── GET /api/preview/:id ──────────────────────────────────────────────────────
/**
 * Fetch full metadata + preview URL for a single track.
 *
 * Note: `previewUrl` will be null for tracks Spotify hasn't provided a clip
 * for. This is expected behaviour — handle gracefully in your UI.
 *
 * Response 200: { id, name, artist, previewUrl, albumArt, ... }
 * Response 400: { error: "Invalid track ID" }
 * Response 404: { error: "Track not found" }
 * Response 500: { error: "..." }
 */
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    validateId(id);

    const token = await getToken();
    const track = await fetchTrackById(id, token);

    return res.json(track);
  } catch (err) {
    console.error("[GET /api/preview/:id]", err.message);
    return res.status(err.status ?? 500).json({ error: err.message });
  }
});

// ── GET /api/preview/batch ────────────────────────────────────────────────────
/**
 * Batch-fetch preview URLs for up to 20 track IDs.
 *
 * Query params:
 *   ids  — comma-separated Spotify track IDs (max 20)
 *
 * Response 200:
 * {
 *   tracks: [
 *     { id, name, artist, previewUrl, albumArt, ... },
 *     { id, error: "..." },   ← individual failures don't abort the batch
 *     ...
 *   ]
 * }
 */
router.get("/", async (req, res) => {
  try {
    const { ids } = req.query;

    if (!ids) {
      return res.status(400).json({
        error: 'Query param "ids" is required.',
        example: "/api/preview?ids=4uLU6h,3aabc1,5xyz99",
      });
    }

    const idList = ids
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);

    if (idList.length === 0) {
      return res.status(400).json({ error: "Provide at least one track ID." });
    }

    const token = await getToken();

    const tracks = await Promise.all(
      idList.map(async (id) => {
        try {
          validateId(id);
          return await fetchTrackById(id, token);
        } catch (err) {
          return { id, error: err.message };
        }
      })
    );

    return res.json({ tracks });
  } catch (err) {
    console.error("[GET /api/preview/batch]", err.message);
    return res.status(500).json({ error: err.message });
  }
});

export default router;
