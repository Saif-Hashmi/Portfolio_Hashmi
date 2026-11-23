/**
 * SEO — shared metadata pieces (used by the root layout and each page).
 *
 * Next.js REPLACES (doesn't merge) a parent's `openGraph` / `twitter` objects
 * when a page sets its own, so every page spreads these shared basics in.
 * The preview IMAGES are added automatically from the opengraph-image.tsx files.
 */
import type { Metadata } from "next";
import { site } from "@/config/site";

/** Open Graph fields every page shares (site name, language). */
export const baseOpenGraph = {
  siteName: site.name,
  locale: "en_US",
} satisfies Metadata["openGraph"];

/** Twitter/X card type: the large image preview. */
export const baseTwitter = {
  card: "summary_large_image",
} satisfies Metadata["twitter"];
