/**
 * services/antithesisEngine.js
 * ─────────────────────────────
 * Maps any genre/mood to its musical "antithesis".
 *
 * Logic layers (applied in order):
 *   1. Direct lookup in ANTITHESIS_MAP
 *   2. Partial-match scan (e.g. "indie rock" → matches "rock")
 *   3. Energy/mood heuristic fallback
 */

// ── Core Antithesis Map ───────────────────────────────────────────────────────
// Each pair is bidirectional: A↔B means A's opposite is B and vice versa.
const ANTITHESIS_PAIRS = [
  ["pop", "death-metal"],
  ["metal", "bossa-nova"],
  ["jazz", "hardstyle"],
  ["classical", "hip-hop"],
  ["edm", "acoustic"],
  ["rock", "ambient"],
  ["country", "techno"],
  ["blues", "dubstep"],
  ["soul", "industrial"],
  ["reggae", "black-metal"],
  ["folk", "drum-and-bass"],
  ["rnb", "grindcore"],
  ["gospel", "industrial-metal"],
  ["opera", "trap"],
  ["punk", "new-age"],
  ["disco", "drone"],
  ["funk", "noise"],
  ["latin", "black-metal"],
  ["indie", "power-metal"],
  ["grunge", "j-pop"],
  ["synth-pop", "death-metal"],
  ["r-n-b", "grindcore"],
  ["alternative", "sleep"],
  ["ska", "dark-ambient"],
  ["swing", "speedcore"],
  ["shoegaze", "gabber"],
  ["k-pop", "sludge-metal"],
  ["house", "funeral-doom-metal"],
  ["trance", "slowcore"],
  ["afrobeat", "post-rock"],
];

// Build a flat map from the pairs (both directions)
const ANTITHESIS_MAP = {};
for (const [a, b] of ANTITHESIS_PAIRS) {
  ANTITHESIS_MAP[a] = b;
  ANTITHESIS_MAP[b] = a;
}

// ── Energy heuristic ─────────────────────────────────────────────────────────
// Genres not in the map get classified as high/low energy and swapped.
const HIGH_ENERGY = ["breakcore", "speedmetal", "jcore", "nightcore"];
const HIGH_ENERGY_FALLBACK = "new-age";
const LOW_ENERGY_FALLBACK = "drum-and-bass";

/**
 * Returns the antithesis Spotify genre seed for a given input string.
 * @param {string} input – any genre name, artist style, or mood
 * @returns {string} – a valid Spotify genre seed
 */
export function getAntithesis(input) {
  const normalised = input.trim().toLowerCase().replace(/\s+/g, "-");

  // 1. Direct hit
  if (ANTITHESIS_MAP[normalised]) return ANTITHESIS_MAP[normalised];

  // 2. Partial match — find a key that the input contains or is contained by
  for (const key of Object.keys(ANTITHESIS_MAP)) {
    if (normalised.includes(key) || key.includes(normalised)) {
      return ANTITHESIS_MAP[key];
    }
  }

  // 3. Energy heuristic fallback
  const isHighEnergy = HIGH_ENERGY.some((e) => normalised.includes(e));
  return isHighEnergy ? HIGH_ENERGY_FALLBACK : LOW_ENERGY_FALLBACK;
}

/**
 * Returns the full antithesis map for inspection/documentation.
 */
export function getFullMap() {
  return ANTITHESIS_MAP;
}

/**
 * Returns all known source genres (one side of each pair).
 */
export function getSupportedGenres() {
  return ANTITHESIS_PAIRS.map(([a, b]) => ({ genre: a, opposite: b }));
}
