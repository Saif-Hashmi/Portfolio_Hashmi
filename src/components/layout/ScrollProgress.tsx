/**
 * SCROLL PROGRESS — the thin 2px accent line at the very top of the screen
 * that grows from left to right as you scroll down the page.
 *
 * Animates only `transform: scaleX` (cheap for the browser).
 * HOW TO CHANGE: thickness → the `h-[2px]` class; color → --accent in globals.css.
 */
"use client";

import { useRef } from "react";
import { useScrollProgress } from "@/lib/use-scroll-progress";

/** ScrollProgress — fixed bar, decorative (hidden from screen readers). */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  // null = track the whole page (0 at the top → 1 at the bottom).
  useScrollProgress(null, (progress) => {
    if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
  });

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="bg-accent pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left"
      style={{ transform: "scaleX(0)" }}
    />
  );
}
