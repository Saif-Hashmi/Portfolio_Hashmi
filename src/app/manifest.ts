/**
 * SEO — WEB APP MANIFEST (/manifest.webmanifest). Name, colors and icons used
 * when someone adds the site to their phone's home screen.
 *
 * Colors come from src/config/brand.ts (dark theme, the default).
 * Icons: the SVG monogram (src/app/icon.svg) and the generated PNGs
 * (src/app/apple-icon.tsx and src/app/pwa-icon/[size]/route.tsx).
 */
import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { brandDark } from "@/config/brand";

/** Builds the manifest. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} — ${site.jobTitle}`,
    short_name: site.name,
    description: site.seo.description,
    start_url: "/",
    display: "standalone",
    background_color: brandDark.bg,
    theme_color: brandDark.bg,
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/pwa-icon/192", type: "image/png", sizes: "192x192" },
      { src: "/pwa-icon/512", type: "image/png", sizes: "512x512" },
      { src: "/pwa-icon/512", type: "image/png", sizes: "512x512", purpose: "maskable" },
    ],
  };
}
