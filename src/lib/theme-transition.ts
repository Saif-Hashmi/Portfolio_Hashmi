/**
 * THEME TRANSITION — the "circular reveal" animation when switching themes.
 *
 * Used by the THEME TOGGLE button (src/components/layout/ThemeToggle.tsx)
 * and later by the command palette.
 *
 * How it works:
 *  1. The browser takes a screenshot of the page in the OLD theme
 *     (View Transitions API: document.startViewTransition).
 *  2. We switch the theme instantly underneath.
 *  3. We animate a growing circle (clip-path) on the NEW page, starting at the
 *     button, until it covers the whole screen.
 *
 * Fallbacks:
 *  • Browser without View Transitions → 250 ms color crossfade (CSS class "theme-fade").
 *  • prefers-reduced-motion → instant switch, no animation.
 *
 * HOW TO CHANGE
 *  • Speed: edit --dur-theme in src/styles/globals.css (default 600ms).
 *  • Easing: edit --ease-in-out in src/styles/globals.css.
 *  • Turn the circle off: replace the body of switchThemeWithReveal with `apply(next)`.
 */
import { flushSync } from "react-dom";

export type ThemeName = "dark" | "light";

type SwitchOptions = {
  /** The theme to switch to. */
  next: ThemeName;
  /** Screen point (px) where the circle starts — usually the toggle button's center. */
  origin: { x: number; y: number };
  /** Function that actually stores the theme (next-themes' setTheme). */
  apply: (theme: ThemeName) => void;
};

/**
 * Reads a CSS time variable like "600ms" or "0.6s" from <html> and returns milliseconds.
 * @param name - CSS custom property name, e.g. "--dur-theme"
 * @param fallback - value used if the variable is missing
 */
function readCssDuration(name: string, fallback: number): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!raw) return fallback;
  const value = parseFloat(raw);
  if (Number.isNaN(value)) return fallback;
  return raw.endsWith("ms") ? value : value * 1000;
}

/**
 * Switches the theme with a circular reveal from `origin`.
 * @returns nothing — the theme is applied as a side effect.
 */
export function switchThemeWithReveal({ next, origin, apply }: SwitchOptions): void {
  const root = document.documentElement;

  /* Applies the theme to <html> immediately AND tells next-themes (which saves
     it to localStorage). Setting the attribute ourselves guarantees the
     View Transition captures the new theme in the same frame. */
  const applyNow = () => {
    root.setAttribute("data-theme", next);
    root.style.colorScheme = next;
    apply(next);
  };

  /* ===================== REDUCED MOTION → instant switch ===================== */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    applyNow();
    return;
  }

  /* ===================== NO VIEW TRANSITIONS → 250ms crossfade ===================== */
  if (typeof document.startViewTransition !== "function") {
    root.classList.add("theme-fade");
    applyNow();
    window.setTimeout(() => root.classList.remove("theme-fade"), 300);
    return;
  }

  /* ===================== VIEW TRANSITIONS → circular reveal ===================== */
  // "theme-vt" disables the default crossfade; "theme-switching" freezes
  // other CSS transitions so the new snapshot is final immediately.
  root.classList.add("theme-vt", "theme-switching");

  const transition = document.startViewTransition(() => {
    // flushSync makes React render the new theme before the "after" snapshot.
    flushSync(applyNow);
  });

  transition.ready
    .then(() => {
      const { x, y } = origin;
      // Radius that reaches the farthest corner of the screen from the origin.
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );
      const easing =
        getComputedStyle(root).getPropertyValue("--ease-in-out").trim() ||
        "cubic-bezier(0.65, 0, 0.35, 1)";

      root.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
        },
        {
          duration: readCssDuration("--dur-theme", 600),
          easing,
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      /* Transition was skipped (e.g. tab hidden) — theme is still applied. */
    });

  transition.finished.finally(() => {
    root.classList.remove("theme-vt", "theme-switching");
  });
}
