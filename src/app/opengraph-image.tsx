/**
 * SEO — HOME PAGE SOCIAL PREVIEW IMAGE (also used by pages without their own).
 *
 * Next.js turns this file into /opengraph-image and adds the og:image tags
 * automatically. Shows: your name, your role, location.
 * The design is shared with case studies: src/lib/og.tsx.
 *
 * HOW TO CHANGE the text: name/role/location come from src/config/site.ts.
 */
import { ImageResponse } from "next/og";
import { site } from "@/config/site";
import { brandDark } from "@/config/brand";
import { OG_SIZE, OgCard, loadOgFonts, loadPortraitDataUrl } from "@/lib/og";

export const alt = `${site.name} — ${site.jobTitle}`;
export const size = OG_SIZE;
export const contentType = "image/png";

/** Draws the home page preview image. */
export default async function OpengraphImage() {
  const [fonts, portrait] = await Promise.all([loadOgFonts(), loadPortraitDataUrl()]);

  return new ImageResponse(
    (
      <OgCard
        eyebrow="Portfolio"
        portrait={portrait}
        // Two lines, passed as an array (Satori lays out a <>fragment</> as a row).
        headline={[
          <div key="name" style={{ display: "flex" }}>
            {site.name}
          </div>,
          // Accent on one phrase only, like the hero
          <div key="accent" style={{ display: "flex", fontStyle: "italic", color: brandDark.accent, fontSize: 84, marginTop: 8 }}>
            interfaces & automations
          </div>,
        ]}
        subline={site.jobTitle}
        footnote={site.location.short}
      />
    ),
    { ...size, fonts },
  );
}
