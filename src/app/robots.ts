/**
 * SEO — ROBOTS (/robots.txt). Tells search engines they may crawl the whole
 * site and where the sitemap is. (The 404 page opts out of indexing on its
 * own with a "noindex" meta tag, see src/app/not-found.tsx.)
 */
import type { MetadataRoute } from "next";
import { abs } from "@/lib/structured-data";

/** Builds robots.txt. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: abs("/sitemap.xml"),
  };
}
