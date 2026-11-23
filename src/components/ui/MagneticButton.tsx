/**
 * MAGNETIC BUTTON — wraps a button/link so it gently pulls toward the mouse.
 *
 * Used on primary CTAs (HERO), social icons, "Resume ↓" (NAV) and
 * "Back to top ↑" (FOOTER). Desktop only: on touch screens it does nothing.
 *
 * Uses plain CSS transforms (no animation library) so it costs almost nothing.
 *
 * HOW TO CHANGE
 *  • Pull distance: `strength` prop (max px the content moves, spec max 8).
 *  • Return speed: the `transition` duration below (--dur-base).
 */
"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type MagneticProps = {
  children: ReactNode;
  /** Maximum distance in px the content moves toward the mouse (default 8). */
  strength?: number;
  className?: string;
};

/**
 * Magnetic — a span that moves its child slightly toward the cursor.
 * @returns an inline-block wrapper around `children`
 */
export function Magnetic({ children, strength = 8, className }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  /** Pointer moves inside: offset = distance from center, scaled to `strength`. */
  const onPointerMove = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    // dx/dy are -1…1 at the edges → multiply by strength (max 8px).
    el.style.transform = `translate3d(${dx * strength}px, ${dy * strength}px, 0)`;
  };

  /** Pointer leaves: glide back to rest. */
  const onPointerLeave = () => {
    if (ref.current) ref.current.style.transform = "translate3d(0, 0, 0)";
  };

  return (
    <span
      ref={ref}
      className={cn(
        "inline-block transition-transform duration-(--dur-base) ease-(--ease-out)",
        className,
      )}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </span>
  );
}
