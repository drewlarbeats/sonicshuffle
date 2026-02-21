/**
 * ╔══════════════════════════════════════════════════════╗
 * ║         SPOTIFY ANTITHESIS — Express Server          ║
 * ║  Finds the musical "opposite" of any genre/artist    ║
 * ╚══════════════════════════════════════════════════════╝
 *
 * Replit-ready: reads SPOTIFY_CLIENT_ID + SPOTIFY_CLIENT_SECRET
 * from Replit Secrets (or a local .env file via dotenv).
 */

import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import authRouter from "./routes/auth.js";
import searchRouter from "./routes/search.js";
import previewRouter from "./routes/preview.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ── API Routes ────────────────────────────────────────────────────────────────
app.use("/api/auth", authRouter);
app.use("/api/search", searchRouter);
app.use("/api/preview", previewRouter);

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) =>
  res.json({ status: "ok", timestamp: new Date().toISOString() })
);

// ── Catch-all: serve frontend SPA ─────────────────────────────────────────────
app.get("*", (_req, res) =>
  res.sendFile(path.join(__dirname, "public", "index.html"))
);

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🎵  Spotify Antithesis server running`);
  console.log(`    ➜  http://localhost:${PORT}\n`);

  if (!process.env.SPOTIFY_CLIENT_ID || !process.env.SPOTIFY_CLIENT_SECRET) {
    console.warn(
      "⚠️   WARNING: SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET not set.\n" +
        "     Add them to Replit Secrets or create a .env file.\n"
    );
  }
});
