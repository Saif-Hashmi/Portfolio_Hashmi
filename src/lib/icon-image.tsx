/**
 * SEO — PNG APP ICONS (apple-touch-icon + home-screen icons).
 *
 * Draws the "SH" monogram on the dark background at any size. Used by
 * src/app/apple-icon.tsx (180×180, iPhone home screen) and
 * src/app/pwa-icon/[size]/route.tsx (192/512, Android home screen).
 * The SVG favicon (browser tab) is src/app/icon.svg.
 *
 * Icons are full-bleed squares (no rounded corners): iOS and Android add
 * their own mask. The monogram sits inside the central 60% "safe zone".
 */
import { ImageResponse } from "next/og";
import { brandDark as c } from "@/config/brand";
import { MONOGRAM_PATHS } from "@/components/ui/Monogram";

/**
 * renderIcon — PNG of the monogram.
 * @param px - width and height in pixels
 * @returns an ImageResponse (PNG)
 */
export function renderIcon(px: number): ImageResponse {
  const mark = Math.round(px * 0.58);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: c.bg }}>
        <svg width={mark} height={mark} viewBox="0 0 48 48" fill="none" stroke={c.fg} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d={MONOGRAM_PATHS.s} />
          <path d={MONOGRAM_PATHS.h} />
          <circle cx="45" cy="36" r="1.9" fill={c.accent} stroke="none" />
        </svg>
      </div>
    ),
    { width: px, height: px },
  );
}
