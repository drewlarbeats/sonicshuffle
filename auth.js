/**
 * routes/auth.js
 * ──────────────
 * Endpoints:
 *   GET  /api/auth/status   — Is the server currently authenticated?
 *   POST /api/auth/refresh  — Force a token refresh (useful for debugging)
 *   GET  /api/auth/genres   — List all supported antithesis genre pairs
 */

import { Router } from "express";
import { getToken, getTokenStatus } from "../services/spotifyToken.js";
import { getSupportedGenres } from "../services/antithesisEngine.js";

const router = Router();

// ── GET /api/auth/status ──────────────────────────────────────────────────────
/**
 * Returns current token cache state. Does NOT expose the token itself.
 *
 * Response 200:
 *   { authenticated: true, expiresInSeconds: 3540, expiresAt: "..." }
 * Response 200 (not yet authed):
 *   { authenticated: false }
 */
router.get("/status", (_req, res) => {
  res.json(getTokenStatus());
});

// ── POST /api/auth/refresh ────────────────────────────────────────────────────
/**
 * Forces a fresh token fetch from Spotify.
 * Useful during development or after rotating credentials.
 *
 * Response 200: { message: "Token refreshed", expiresInSeconds: ... }
 * Response 500: { error: "..." }
 */
router.post("/refresh", async (_req, res) => {
  try {
    await getToken(); // internal cache is cleared on next call after expiry
    const status = getTokenStatus();
    res.json({ message: "Token refreshed successfully.", ...status });
  } catch (err) {
    console.error("[POST /api/auth/refresh]", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/auth/genres ──────────────────────────────────────────────────────
/**
 * Returns the list of genre ↔ opposite pairs the engine knows about.
 * Great for populating a UI dropdown or autocomplete.
 *
 * Response 200: { genres: [{ genre: "pop", opposite: "death-metal" }, ...] }
 */
router.get("/genres", (_req, res) => {
  res.json({ genres: getSupportedGenres() });
});

export default router;
