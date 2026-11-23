/**
 * SCROLL PROGRESS — the thin 2px accent line at the very top of the screen
 * that grows from left to right as you scroll down the page.
 *
 * Animates only `transform: scaleX` (cheap for the browser).
 * HOW TO CHANGE: thickness → the `h-[2px]` class; color → --accent in globals.css.
 */
"use client";

import { motion, useScroll } from "motion/react";

/** ScrollProgress — fixed bar, decorative (hidden from screen readers). */
export function ScrollProgress() {
  // scrollYProgress goes from 0 (top) to 1 (bottom of the page).
  const { scrollYProgress } = useScroll();

  return (
    <motion.div
      aria-hidden="true"
      className="bg-accent pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left"
      style={{ scaleX: scrollYProgress }}
    />
  );
}
