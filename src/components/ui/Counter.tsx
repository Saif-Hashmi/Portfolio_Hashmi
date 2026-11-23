/**
 * COUNTER — a number that counts up from 0 when it scrolls into view.
 * Used in the ABOUT stat strip.
 *
 * The final number is in the server HTML (SEO + no-JS); the count-up only
 * plays in the browser, once. Reduced motion → no count-up.
 * HOW TO CHANGE: speed → DURATION_MS.
 */
"use client";

import { useEffect, useRef } from "react";

const DURATION_MS = 1400;

/**
 * Counter
 * @param value - the final number
 */
export function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || value <= 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION_MS);
          const eased = 1 - Math.pow(1 - t, 4); // ease-out quart
          el.textContent = String(Math.round(eased * value));
          if (t < 1) raf = requestAnimationFrame(step);
        };
        el.textContent = "0";
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}
