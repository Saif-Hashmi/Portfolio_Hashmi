/**
 * MONOGRAM — the "SH" mark. Used in the NAV (logo), the PRELOADER (drawn as a
 * stroke animation) and the favicon / OG image.
 *
 * Drawn as strokes (not filled letters) so it can be "written" on screen.
 * HOW TO CHANGE: edit the two `d` paths below (48×48 grid). Keep the favicon (src/app/icon.svg) in sync.
 */
import type { SVGProps } from "react";

/** The raw path data, exported so the preloader can animate each stroke. */
export const MONOGRAM_PATHS = {
  /* The "S": two soft curves. */
  s: "M20.5 15.5C19.3 13.1 17.2 12 14.6 12 11.3 12 9 14.1 9 17c0 6.6 12 4.3 12 12.4 0 3.8-2.7 6.6-6.5 6.6-3 0-5.3-1.4-6.3-3.8",
  /* The "H": two stems and a crossbar. */
  h: "M28 12v24M40 12v24M28 24h12",
} as const;

type MonogramProps = SVGProps<SVGSVGElement> & { size?: number };

/**
 * Monogram — static "SH" mark in the current text color.
 * @param size - width/height in px (default 32)
 */
export function Monogram({ size = 32, ...props }: MonogramProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={MONOGRAM_PATHS.s} />
      <path d={MONOGRAM_PATHS.h} />
    </svg>
  );
}
