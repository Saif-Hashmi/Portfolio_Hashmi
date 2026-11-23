/**
 * PRELOADER — the short intro shown on a visitor's FIRST visit per session.
 *
 *   • a mono counter 00 → 100 (bottom left)
 *   • the "SH" monogram drawn as a stroke (center)
 *   • then a curtain wipes up to reveal the HERO
 * Total ≤ 1.6s. Skipped on repeat visits (sessionStorage) and with reduced motion.
 *
 * The overlay is in the server HTML but hidden by CSS unless <html> has the
 * "preloading" class (set by HeadScript.tsx before paint) — so it never flashes
 * for visitors who shouldn't see it.
 *
 * HOW TO CHANGE: total length → COUNT_MS + CURTAIN_MS, hard cap → TOTAL_MS (keep ≤ 1600).
 */
"use client";

import { useEffect, useRef } from "react";
import { MONOGRAM_PATHS } from "@/components/ui/Monogram";
import { INTRO_SESSION_KEY } from "./HeadScript";

/* Counter + stroke drawing time, then the curtain wipe. */
const COUNT_MS = 1000;
const CURTAIN_MS = 600;
/* Hard limit: the overlay is fully gone this long after the page STARTED
   loading (spec: ≤ 1.6s). The overlay is visible from the very first paint,
   but this code only runs once React has loaded, so the time already spent
   loading is subtracted from the counter. Safety net: HeadScript.tsx. */
const TOTAL_MS = 1600;
/* The counter never runs shorter than this, even on a slow load. */
const MIN_COUNT_MS = 300;

/** Preloader — full-screen overlay (decorative). */
export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("preloading")) return;
    const root = rootRef.current;
    const counter = counterRef.current;
    if (!root || !counter) return;

    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      /* storage blocked — intro may show again, harmless */
    }

    let raf = 0;
    const start = performance.now(); // ms since the page started loading
    // Shorten the counter by however long loading already took.
    const countMs = Math.max(MIN_COUNT_MS, Math.min(COUNT_MS, TOTAL_MS - CURTAIN_MS - start));
    /* Counter 00 → 100 with an ease-out curve. */
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / countMs);
      const eased = 1 - Math.pow(1 - t, 3);
      counter.textContent = String(Math.round(eased * 100)).padStart(2, "0");
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    /* Curtain: slide the overlay up, then remove the class (hero starts animating). */
    const curtain = window.setTimeout(() => {
      root.style.transition = `transform ${CURTAIN_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`;
      root.style.transform = "translate3d(0, -100%, 0)";
      // Hero lines start rising while the curtain is mid-way.
      window.setTimeout(() => html.classList.remove("preloading"), CURTAIN_MS * 0.45);
    }, countMs);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(curtain);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="preloader bg-bg fixed inset-0 z-[110] flex-col items-center justify-center"
    >
      {/* SH monogram — each stroke draws itself */}
      <svg
        viewBox="0 0 48 48"
        width="88"
        height="88"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-fg"
      >
        <path d={MONOGRAM_PATHS.s} pathLength={1} className="preloader-stroke" />
        <path d={MONOGRAM_PATHS.h} pathLength={1} className="preloader-stroke" style={{ animationDelay: "260ms" }} />
      </svg>

      {/* Counter + label */}
      <div className="container-site label-mono text-fg-secondary absolute inset-x-0 bottom-8 flex items-end justify-between">
        <span>
          <span ref={counterRef} className="text-fg font-serif text-6xl tracking-normal tabular-nums">
            00
          </span>
        </span>
        <span>Saif Hashmi — Portfolio</span>
      </div>
    </div>
  );
}
