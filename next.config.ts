/**
 * NEXT.JS CONFIG — build & runtime settings for the whole site.
 *
 * What you might edit here:
 *  - `images.remotePatterns`: add a domain if you want to load images from
 *    another website through next/image.
 */
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Serve modern formats first (AVIF, then WebP) for smaller files.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // PROJECTS section: GitHub's auto-generated social preview images.
      { protocol: "https", hostname: "opengraph.githubassets.com" },
      // GitHub avatars (used as a fallback picture in a few places).
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
};

export default nextConfig;
