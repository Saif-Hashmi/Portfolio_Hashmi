/**
 * UTILS — small helper functions shared across the site.
 */
import type { CSSProperties } from "react";

/**
 * Joins class names, skipping empty/false values.
 * @example cn("a", isActive && "b") → "a b" or "a"
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * True if a keyboard event happened while typing in a form field — then global
 * shortcuts (T for theme, ⌘K for the palette) must not steal the key.
 */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

/**
 * Copies text to the clipboard.
 * @returns true on success
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** True when the visitor asked the OS for reduced motion. Client-only. */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Name of the custom event that opens the command palette from anywhere. */
export const OPEN_PALETTE_EVENT = "open-command-palette";

/**
 * Name of the custom event that tells the custom CURSOR to re-check what's
 * under it. Fire it after removing an overlay (lightbox, menu) so the cursor
 * doesn't stay in a hover state: window.dispatchEvent(new Event(CURSOR_REFRESH_EVENT))
 */
export const CURSOR_REFRESH_EVENT = "cursor-refresh";

/**
 * Style object that delays a scroll reveal (for staggered entrances).
 * @param ms - delay in milliseconds
 * @example <div data-reveal style={revealDelay(120)} />
 */
export function revealDelay(ms: number): CSSProperties {
  return { "--reveal-delay": `${ms}ms` } as CSSProperties;
}

/**
 * Turns a repo slug into a readable title: "my-cool-app" → "My Cool App".
 * Keeps common abbreviations upper-case (CPP → C++, API, UI…).
 */
export function prettifyName(slug: string): string {
  const special: Record<string, string> = {
    cpp: "C++",
    api: "API",
    ui: "UI",
    ai: "AI",
    mlm: "MLM",
    sql: "SQL",
    css: "CSS",
    html: "HTML",
    js: "JS",
    "8086": "8086",
  };
  return slug
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => special[word.toLowerCase()] ?? word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Style object that delays a page-load fade-up (class "hero-fade").
 * @param ms - delay in milliseconds
 * @example <p className="hero-fade" style={fadeDelay(350)} />
 */
export function fadeDelay(ms: number): CSSProperties {
  return { "--fade-delay": `${ms}ms` } as CSSProperties;
}
