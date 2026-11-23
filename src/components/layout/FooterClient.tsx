/**
 * FOOTER — interactive bits (client components used inside Footer.tsx):
 *   • <Wordmark />  the giant outlined "SAIF HASHMI" that spans the full width
 *   • <BackToTop /> the magnetic "Back to top ↑" button
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { scrollToId } from "@/lib/scroll";
import { Magnetic } from "@/components/ui/MagneticButton";

/* ===================== FOOTER — WORDMARK ===================== */
/**
 * Wordmark — giant outlined text that exactly fills the container width.
 * It's an SVG: after the font loads we measure the text and fit the viewBox to
 * it, so it's always edge-to-edge at any screen size (no guessing font sizes).
 * HOW TO CHANGE: outline color → stroke class; hover fill → hover:fill-* class.
 * @param text - the words to show (e.g. "SAIF HASHMI")
 */
export function Wordmark({ text }: { text: string }) {
  const textRef = useRef<SVGTextElement>(null);
  // A reasonable first guess (used for the server render, before measuring).
  const [viewBox, setViewBox] = useState("0 -150 1000 180");

  useEffect(() => {
    const fit = () => {
      const box = textRef.current?.getBBox();
      if (box && box.width > 0) {
        setViewBox(`${box.x} ${box.y} ${box.width} ${box.height}`);
      }
    };
    fit();
    // Re-measure once the Instrument Serif font has finished loading.
    document.fonts?.ready.then(fit).catch(() => {});
  }, []);

  return (
    <svg
      viewBox={viewBox}
      className="block h-auto w-full overflow-visible"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      data-cursor="invert"
    >
      <text
        ref={textRef}
        x="0"
        y="0"
        className="fill-transparent stroke-(--fg-muted) font-serif transition-[fill,stroke] duration-(--dur-slow) ease-(--ease-out) hover:fill-(--accent-soft) hover:stroke-(--accent)"
        style={{ fontSize: 160, strokeWidth: 0.9, letterSpacing: "-0.02em" }}
      >
        {text}
      </text>
    </svg>
  );
}

/* ===================== FOOTER — BACK TO TOP ===================== */
/** BackToTop — round magnetic button that smooth-scrolls to the top. */
export function BackToTop() {
  return (
    <Magnetic>
      <button
        type="button"
        onClick={() => scrollToId("top")}
        className="border-line hover:border-accent hover:text-accent-ink group inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm transition-colors duration-(--dur-base)"
      >
        Back to top
        <ArrowUp
          size={14}
          aria-hidden="true"
          className="transition-transform duration-(--dur-base) ease-(--ease-out) group-hover:-translate-y-0.5"
        />
      </button>
    </Magnetic>
  );
}
