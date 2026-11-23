/**
 * THEME TOGGLE — the sun ↔ moon button in the NAV (top right).
 *
 * What it does:
 *  • Click → switches between the dark "Editorial Night" and light "Swiss Paper"
 *    themes with a circular reveal that grows out of the button.
 *  • Keyboard shortcut: press T anywhere (except while typing in a field).
 *  • Shows a tooltip "Light theme · T" on hover / keyboard focus.
 *
 * Styles + the morph animation: ThemeToggle.module.css (same folder).
 * The reveal animation itself: src/lib/theme-transition.ts.
 */
"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { switchThemeWithReveal, type ThemeName } from "@/lib/theme-transition";
import { isTypingTarget } from "@/lib/utils";
import styles from "./ThemeToggle.module.css";

/**
 * Hook: gives back a `toggle(origin?)` function that switches the theme with the
 * circular reveal. Also used by the command palette (Phase 2).
 * @returns { theme, toggle } — `theme` is undefined until mounted (server has no theme).
 */
export function useThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const theme: ThemeName | undefined = mounted
    ? resolvedTheme === "light"
      ? "light"
      : "dark"
    : undefined;

  const toggle = useCallback(
    (origin?: { x: number; y: number }) => {
      // Read the live attribute so rapid toggles never get out of sync.
      const current =
        document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next: ThemeName = current === "dark" ? "light" : "dark";
      switchThemeWithReveal({
        next,
        // No origin (e.g. command palette) → reveal from the top-right corner.
        origin: origin ?? { x: window.innerWidth - 40, y: 36 },
        apply: (t) => setTheme(t),
      });
    },
    [setTheme],
  );

  return { theme, toggle };
}

/**
 * ThemeToggle button.
 * @returns a 40px round button with the morphing sun/moon icon.
 */
export function ThemeToggle() {
  const { theme, toggle } = useThemeToggle();
  const buttonRef = useRef<HTMLButtonElement>(null);
  // Unique id for the SVG mask (in case the toggle appears twice on a page).
  const maskId = `tt-mask-${useId().replace(/:/g, "")}`;

  /** Starts the reveal from the center of the button. */
  const toggleFromButton = useCallback(() => {
    const rect = buttonRef.current?.getBoundingClientRect();
    toggle(rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined);
  }, [toggle]);

  /* ===================== KEYBOARD SHORTCUT: T ===================== */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "t" && event.key !== "T") return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (isTypingTarget(event.target)) return;
      event.preventDefault();
      toggleFromButton();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleFromButton]);

  const label =
    theme === undefined
      ? "Toggle theme"
      : theme === "dark"
        ? "Switch to light theme"
        : "Switch to dark theme";

  return (
    <button
      ref={buttonRef}
      type="button"
      className={styles.button}
      onClick={toggleFromButton}
      aria-label={label}
      // "pressed" = dark theme is on.
      aria-pressed={theme === undefined ? undefined : theme === "dark"}
      aria-keyshortcuts="T"
    >
      {/* Morphing sun ↔ moon icon (decorative — the label is on the button) */}
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          {/* The "bite" that turns the circle into a crescent moon */}
          <circle className={styles.bite} cx="18" cy="6" r="7.5" fill="black" />
        </mask>
        {/* Core: full moon size; scaled down into the sun's center in light theme */}
        <circle className={styles.core} cx="12" cy="12" r="9" fill="currentColor" mask={`url(#${maskId})`} />
        {/* Sun rays */}
        <g className={styles.rays} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <line x1="12" y1="1.5" x2="12" y2="3.5" />
          <line x1="12" y1="20.5" x2="12" y2="22.5" />
          <line x1="1.5" y1="12" x2="3.5" y2="12" />
          <line x1="20.5" y1="12" x2="22.5" y2="12" />
          <line x1="4.6" y1="4.6" x2="6" y2="6" />
          <line x1="18" y1="18" x2="19.4" y2="19.4" />
          <line x1="4.6" y1="19.4" x2="6" y2="18" />
          <line x1="18" y1="6" x2="19.4" y2="4.6" />
        </g>
      </svg>

      {/* Tooltip — text follows the current theme via CSS, shortcut key shown */}
      <span className={styles.tooltip} aria-hidden="true">
        <span className="dark:inline hidden">Light theme</span>
        <span className="dark:hidden inline">Dark theme</span>
        <kbd className={styles.kbd}>T</kbd>
      </span>
    </button>
  );
}
