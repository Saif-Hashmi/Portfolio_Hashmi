/**
 * SECTION LABEL — the small mono label above each section heading,
 * e.g. "02 — ABOUT". Used by every section (ABOUT, SKILLS, SELECTED WORK, ...).
 *
 * When it scrolls into view, the letters briefly "scramble" through random
 * characters and settle on the real text (400ms). The real text is always in
 * the server HTML, so SEO and screen readers never see the scramble.
 *
 * HOW TO CHANGE: scramble length → DURATION_MS; turn it off → render the
 * text without the effect (or set DURATION_MS = 0).
 */
"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const DURATION_MS: number = 400;
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+";

type SectionLabelProps = {
  /** Two-digit section number, e.g. "02". */
  index: string;
  /** Section name, e.g. "About". */
  label: string;
  /** Optional suffix, e.g. "(4)" for counts. */
  suffix?: string;
  className?: string;
};

/**
 * SectionLabel
 * @returns <p> with "NN — LABEL" in mono caps, accent color.
 */
export function SectionLabel({ index, label, suffix, className }: SectionLabelProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = `${index} — ${label}${suffix ? ` ${suffix}` : ""}`.toUpperCase();

  useEffect(() => {
    const el = ref.current;
    if (!el || DURATION_MS === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    /** Plays the scramble once. */
    const play = () => {
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION_MS);
        // Characters settle left → right as t goes 0 → 1.
        const settled = Math.floor(t * text.length);
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i] ?? "";
          out += i < settled || ch === " " || ch === "—" ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        el.textContent = out;
        if (t < 1) raf = requestAnimationFrame(step);
        else el.textContent = text;
      };
      raf = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          play();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text]);

  return (
    <p className={cn("label-mono text-accent-ink", className)}>
      {/* aria-label keeps the real text for screen readers during the scramble */}
      <span ref={ref} aria-label={text}>
        {text}
      </span>
    </p>
  );
}
