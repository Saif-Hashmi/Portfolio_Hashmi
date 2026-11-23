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
  // PROJECTS: ship /public/projects with the server code, so custom project
  // images are still detected when Vercel refreshes the page hourly (ISR).
  outputFileTracingIncludes: {
    "/": ["./public/projects/**/*"],
  },
  poweredByHeader: false,
  /* PERFORMANCE — smaller first JavaScript download (~50 kB less).
     "motion/react" is only a re-export of "framer-motion", but it does it in a
     way (`import * as fm`) that stops the bundler from removing unused parts,
     so the FULL animation engine was shipped up front — defeating the lazy
     loading in src/components/providers/MotionProvider.tsx. Pointing the
     import straight at "framer-motion" (same code, same API) fixes that.
     Safe to remove if a future Motion version fixes its entry file. */
  webpack: (config: { resolve: { alias: Record<string, string> } }) => {
    config.resolve.alias = { ...config.resolve.alias, "motion/react$": "framer-motion" };
    return config;
  },
  images: {
    // Serve modern formats first (AVIF, then WebP) for smaller files.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // GitHub avatars (used as a fallback picture in a few places).
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
};

export default nextConfig;
