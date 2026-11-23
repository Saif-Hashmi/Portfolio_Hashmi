/**
 * SKILLS — SPOTLIGHT GRID (client wrapper around the bento tiles).
 *
 * Tracks the mouse and writes its position into each tile as CSS variables
 * (--mx / --my). The tile's CSS then paints a soft accent radial gradient at
 * that spot — a "spotlight" that follows the cursor (desktop only).
 * One listener for the whole grid, so it's very cheap.
 */
"use client";

import type { PointerEvent, ReactNode } from "react";

/** SpotlightGrid — renders a <ul> grid; children should be <li data-spotlight>. */
export function SpotlightGrid({ children, className }: { children: ReactNode; className?: string }) {
  const onPointerMove = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse") return;
    const tile = (e.target as HTMLElement).closest<HTMLElement>("[data-spotlight]");
    if (!tile) return;
    const rect = tile.getBoundingClientRect();
    tile.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    tile.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <ul className={className} onPointerMove={onPointerMove}>
      {children}
    </ul>
  );
}
