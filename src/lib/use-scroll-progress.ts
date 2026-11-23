/**
 * useScrollProgress — a tiny hook that reports how far an element has
 * travelled through the screen, as a number from 0 to 1.
 *
 * Used by: SCROLL PROGRESS bar (whole page), ABOUT portrait parallax,
 * EXPERIENCE timeline line. Much lighter than an animation library's scroll
 * engine, and it never re-renders React — it calls your function directly.
 *
 * Example: progress is 0 when the element's TOP reaches 80% down the screen
 * and 1 when its BOTTOM reaches 50% down:
 *   useScrollProgress(ref, (p) => (line.style.transform = `scaleY(${p})`), { start: 0.8, end: 0.5 });
 */
"use client";

import { useEffect, useRef, type RefObject } from "react";

type Options = {
  /** Viewport fraction where progress = 0 (element top). Default 1 = bottom of screen. */
  start?: number;
  /** Viewport fraction where progress = 1 (element bottom). Default 0 = top of screen. */
  end?: number;
};

/**
 * @param ref - the element to track; pass `null` to track the whole page
 * @param onProgress - called with 0…1 on every animation frame while scrolling
 * @param options - start / end viewport fractions (see above)
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null> | null,
  onProgress: (progress: number) => void,
  { start = 1, end = 0 }: Options = {},
) {
  // Keep the latest callback without re-subscribing.
  const callback = useRef(onProgress);
  callback.current = onProgress;

  useEffect(() => {
    let frame = 0;

    /** Computes progress and reports it (clamped 0…1). */
    const measure = () => {
      frame = 0;
      const vh = window.innerHeight;
      let progress: number;
      if (!ref) {
        // Whole page: 0 at the top, 1 at the very bottom.
        const max = document.documentElement.scrollHeight - vh;
        progress = max > 0 ? window.scrollY / max : 0;
      } else {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        // Linear between "top at start·vh" (0) and "bottom at end·vh" (1).
        progress = (vh * start - rect.top) / (vh * (start - end) + rect.height);
      }
      callback.current(Math.min(1, Math.max(0, progress)));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ref, start, end]);
}
