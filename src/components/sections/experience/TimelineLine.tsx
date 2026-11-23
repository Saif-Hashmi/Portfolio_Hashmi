/**
 * EXPERIENCE — the vertical timeline line that "draws itself" as you scroll.
 *
 * A faint full-height track, with an accent line on top that grows from 0% to
 * 100% height as the timeline passes through the screen (scaleY = cheap).
 * Reduced motion → the line is simply fully drawn.
 * HOW TO CHANGE when it starts/finishes drawing: the start / end values below.
 */
"use client";

import { useRef, type ReactNode } from "react";
import { useScrollProgress } from "@/lib/use-scroll-progress";

/** TimelineLine — wraps the timeline list and draws the line beside it. */
export function TimelineLine({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  // 0 when the timeline top reaches 80% of the screen, 1 when its bottom reaches 50%.
  useScrollProgress(
    ref,
    (progress) => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (lineRef.current) lineRef.current.style.transform = `scaleY(${reduce ? 1 : progress})`;
    },
    { start: 0.8, end: 0.5 },
  );

  return (
    <div ref={ref} className="relative">
      {/* Track + drawing line (left edge, aligned with the dots) */}
      <div aria-hidden="true" className="bg-line absolute top-2 bottom-2 left-[7px] w-px">
        <div ref={lineRef} className="bg-accent absolute inset-0 origin-top" style={{ transform: "scaleY(0)" }} />
      </div>
      {children}
    </div>
  );
}
