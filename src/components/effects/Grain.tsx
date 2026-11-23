/**
 * GRAIN — the subtle film-grain texture over the whole site (both themes).
 *
 * A fixed, full-screen layer filled with SVG "turbulence" noise. It never
 * blocks clicks (pointer-events: none) and is hidden from screen readers.
 *
 * HOW TO CHANGE
 * • Strength: edit --grain-opacity in src/styles/globals.css (per theme, spec 3–4%).
 * • Coarser / finer grain: change baseFrequency below (higher = finer).
 * • Remove it: delete <Grain /> from src/app/layout.tsx.
 */

/* The noise image, inlined as a data URL so there's no extra network request. */
const NOISE_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`,
);

/** Grain — server component, zero JavaScript. */
export function Grain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60]"
      style={{
        backgroundImage: `url("data:image/svg+xml,${NOISE_SVG}")`,
        backgroundSize: "220px 220px",
        opacity: "var(--grain-opacity)",
      }}
    />
  );
}
