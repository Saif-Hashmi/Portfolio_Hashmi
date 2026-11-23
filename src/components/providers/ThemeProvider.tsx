/**
 * THEME PROVIDER — makes the light/dark theme work across the whole site.
 *
 * Wraps the app with next-themes, which:
 *  • writes data-theme="dark" | "light" on <html> (our CSS tokens key off it)
 *  • remembers the visitor's choice in localStorage ("theme")
 *  • on a first visit, follows the OS setting (prefers-color-scheme)
 *  • injects a tiny inline script in <head> so the right theme is applied
 *    BEFORE the page paints → no flash of the wrong theme.
 *
 * The toggle button itself is src/components/layout/ThemeToggle.tsx.
 */
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

/**
 * ThemeProvider
 * @param children - the whole app
 * @returns the app wrapped in the theme context
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      themes={["dark", "light"]}
      // First visit: follow the OS. (Without JS, CSS falls back to the dark
      // "Editorial Night" theme, which is our signature look.)
      defaultTheme="system"
      enableSystem
      // We run our own transition (circular reveal), so don't let next-themes
      // interfere with CSS transitions.
      disableTransitionOnChange={false}
    >
      {children}
    </NextThemesProvider>
  );
}
