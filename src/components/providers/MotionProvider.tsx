/**
 * MOTION PROVIDER — makes the animation library small on first load.
 *
 * Components use the lightweight `m.div` / `m.li` (not `motion.div`), and this
 * provider downloads the real animation features (src/lib/motion-features.ts)
 * right after the page becomes interactive. Before that, elements simply
 * render in their final state — nothing is hidden.
 *
 * `strict` makes the app throw in development if someone uses `motion.*`
 * instead of `m.*` (which would silently bring the whole library back).
 *
 * HOW TO USE IN A NEW COMPONENT:  import { m } from "motion/react"; <m.div animate={…} />
 */
"use client";

import type { ReactNode } from "react";
import { LazyMotion } from "motion/react";

/* Loads the full feature set (animations + layout animations) lazily. */
const loadFeatures = () => import("@/lib/motion-features").then((mod) => mod.default);

/** MotionProvider — wrap the whole app once (root layout). */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
