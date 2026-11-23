/**
 * SMOOTH SCROLL — gives the whole site its soft, "weighted" scrolling (Lenis).
 *
 * • Turned OFF automatically for visitors with prefers-reduced-motion
 *   (they get normal browser scrolling).
 * • Not scroll-jacking: the wheel/trackpad still controls the page 1:1 in
 *   distance; Lenis only smooths the motion.
 * • Elements with the attribute `data-lenis-prevent` (e.g. the command
 *   palette list, horizontal galleries) scroll natively inside.
 *
 * HOW TO CHANGE
 * • Smoother / heavier feel: raise `duration` (seconds). Snappier: lower it.
 * • Turn smooth scroll off completely: remove <SmoothScroll /> from src/app/layout.tsx.
 */
"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { setLenis } from "@/lib/scroll";

/** SmoothScroll — renders nothing; just starts/stops Lenis. */
export function SmoothScroll() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;

    /** Starts Lenis unless reduced motion is on. */
    const start = () => {
      if (media.matches || lenis) return;
      lenis = new Lenis({
        duration: 1.15, // seconds a wheel "flick" takes to settle
        easing: (t) => 1 - Math.pow(1 - t, 4), // ease-out quart — calm, never bouncy
        smoothWheel: true,
        autoRaf: true, // Lenis runs its own requestAnimationFrame loop
        anchors: { offset: -24 }, // smooth-scroll for in-page "#section" links
      });
      setLenis(lenis);
    };

    /** Stops Lenis and restores native scrolling. */
    const stop = () => {
      lenis?.destroy();
      lenis = null;
      setLenis(null);
    };

    start();
    // If the visitor toggles reduced motion while on the page, follow it.
    const onChange = () => (media.matches ? stop() : start());
    media.addEventListener("change", onChange);

    return () => {
      media.removeEventListener("change", onChange);
      stop();
    };
  }, []);

  return null;
}
