/**
 * SCROLL HELPERS — one place to scroll the page, used by the NAV, mobile menu,
 * command palette, "Back to top" button and HERO buttons.
 *
 * When Lenis smooth scrolling is active (src/components/effects/SmoothScroll.tsx)
 * these helpers use it; otherwise they fall back to the browser's native scroll.
 */
import type Lenis from "lenis";

/* The single Lenis instance (null when smooth scroll is off, e.g. reduced motion). */
let lenisInstance: Lenis | null = null;

/** Called by SmoothScroll when Lenis starts/stops. */
export function setLenis(instance: Lenis | null): void {
  lenisInstance = instance;
}

/** Returns the active Lenis instance, or null. */
export function getLenis(): Lenis | null {
  return lenisInstance;
}

/**
 * Smoothly scrolls to a section by its id (e.g. "about").
 * @param id - element id without "#"; "top" scrolls to the very top
 * @returns true if the target was found
 */
export function scrollToId(id: string): boolean {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (id === "top") {
    if (lenisInstance) lenisInstance.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    return true;
  }

  const target = document.getElementById(id);
  if (!target) return false;

  if (lenisInstance) {
    // Small negative offset so the section label isn't glued to the top edge.
    lenisInstance.scrollTo(target, { offset: -24, duration: 1.4 });
  } else {
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  // Move keyboard focus to the section so screen readers follow along.
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  return true;
}

/**
 * Locks / unlocks page scrolling (used while the mobile menu or command
 * palette is open so the page behind doesn't move).
 */
export function setScrollLocked(locked: boolean): void {
  if (lenisInstance) {
    if (locked) lenisInstance.stop();
    else lenisInstance.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}
