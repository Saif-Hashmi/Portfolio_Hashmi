/**
 * BRAND COLORS (for places that CAN'T read CSS variables).
 *
 * The website itself gets its colors from the design tokens in
 * src/styles/globals.css. A few things are generated outside the browser and
 * can't read those variables, so they use these copies instead:
 *   • social preview images (OG images) — src/app/opengraph-image.tsx, src/lib/og.tsx
 *   • the favicon / apple touch icon     — src/app/icon.svg, src/app/apple-icon.tsx
 *   • the browser theme-color            — src/app/layout.tsx (viewport)
 *   • the web app manifest               — src/app/manifest.ts
 *
 * HOW TO CHANGE: if you change a theme color in globals.css, update the same
 * color here so previews and icons still match. (src/app/icon.svg has the
 * colors written inside the file, update it by hand too.)
 */

/* ===================== DARK THEME "Editorial Night" (mirrors globals.css) ===================== */
export const brandDark = {
  /** --bg: page background */
  bg: "#0A0A0B",
  /** --surface: cards */
  surface: "#111113",
  /** --line: hairlines (solid version) */
  line: "#232326",
  /** --fg: main text (warm ivory) */
  fg: "#EDEAE4",
  /** --fg-secondary: sub text */
  fgSecondary: "#9A968F",
  /** --accent: warm amber */
  accent: "#F2A541",
} as const;

/* ===================== LIGHT THEME "Swiss Paper" (mirrors globals.css) ===================== */
export const brandLight = {
  /** --bg: warm paper */
  bg: "#F4F2ED",
  /** --fg: main text */
  fg: "#121212",
  /** --accent: burnt vermilion */
  accent: "#D94A1E",
} as const;
