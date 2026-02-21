// src/theme.js
// ─────────────────────────────────────────────
// Single source of truth for colors, spacing,
// typography, and shadows used across the app.
// ─────────────────────────────────────────────

export const colors = {
  bg:          "#080808",
  surface:     "#111111",
  surfaceHigh: "#181818",
  border:      "#202020",
  borderBright:"#2a2a2a",
  accent:      "#c8f53b",   // electric lime
  accentDim:   "#8aaa28",
  accentFaint: "rgba(200,245,59,0.10)",
  muted:       "#555555",
  mutedBright: "#777777",
  text:        "#e8e8e8",
  textSoft:    "#aaaaaa",
  danger:      "#ff4d4d",
  white:       "#ffffff",
};

export const spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const radius = {
  sm:  6,
  md:  10,
  lg:  16,
  xl:  24,
  pill: 999,
};

export const font = {
  // weights mapped for cross-platform consistency
  light:   "300",
  regular: "400",
  medium:  "500",
  bold:    "700",
};

export const shadow = {
  accent: {
    shadowColor:   colors.accent,
    shadowOffset:  { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius:  12,
    elevation:     8,
  },
  card: {
    shadowColor:   "#000",
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius:  8,
    elevation:     6,
  },
};
