/**
 * ROOT LAYOUT — wraps EVERY page of the website.
 *
 * It sets up:
 *  • the three fonts (src/app/fonts.ts) as CSS variables on <html>
 *  • the global styles + design tokens (src/styles/globals.css)
 *  • the light/dark theme system (no flash on load)
 *  • the "Skip to content" link for keyboard users
 *  • basic metadata (full SEO is added in Phase 7)
 *  • the layout shell: NAV, FOOTER, smooth scroll (Lenis), scroll progress
 *    bar, film grain, toasts, and (loaded after hydration) the custom cursor
 *    and command palette
 *
 *  • the intro PRELOADER and the scroll-reveal system (HeadScript + RevealObserver)
 *  • the LIVE BACKGROUND: a CSS gradient rendered on the server, with the
 *    WebGL fog + particles fading in on top after hydration
 *
 * Later phases add here: JSON-LD structured data.
 */
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { fontVariables } from "./fonts";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { SmoothScroll } from "@/components/effects/SmoothScroll";
import { Grain } from "@/components/effects/Grain";
import { BackgroundFallback } from "@/components/effects/live-background/BackgroundFallback";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { ClientEffects } from "@/components/layout/ClientEffects";
import { HeadScript } from "@/components/layout/HeadScript";
import { Preloader } from "@/components/layout/Preloader";
import { PageTransitions } from "@/components/layout/PageTransitions";
import { RevealObserver } from "@/components/effects/RevealObserver";
import { Toaster } from "@/components/ui/Toast";
import { getFooterItems, getNavItems, site } from "@/config/site";
import "@/styles/globals.css";

/* ===================== METADATA (title, description) ===================== */
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.seo.defaultTitle, template: site.seo.titleTemplate },
  description: site.seo.description,
};

/* ===================== VIEWPORT + THEME COLOR =====================
   theme-color tints the browser UI (mobile address bar) to match each theme.
   Values match --bg in globals.css. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0B" },
    { media: "(prefers-color-scheme: light)", color: "#F4F2ED" },
  ],
};

/**
 * RootLayout
 * @param children - the current page
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  // Section links shared by the NAV, FOOTER and command palette.
  const navItems = getNavItems();

  return (
    // suppressHydrationWarning: next-themes sets data-theme on <html> before
    // React loads, which is expected and harmless.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Runs before paint: enables scroll reveals + decides on the intro preloader */}
        <HeadScript />
      </head>
      <body>
        {/* Skip link — first thing keyboard users reach; jumps past the nav */}
        <a
          href="#main"
          className="label-mono fixed top-3 left-3 z-[100] -translate-y-24 rounded-sm bg-btn px-4 py-3 text-btn-fg transition-transform duration-300 focus:translate-y-0"
        >
          Skip to content
        </a>

        <ThemeProvider>
          <MotionProvider>
            {/* Intro (first visit per session only) */}
            <Preloader />

            {/* Behaviour + decoration layers (no visible layout) */}
            <RevealObserver />
          <PageTransitions />
            <SmoothScroll />
            <BackgroundFallback />
            <ScrollProgress />
            <Grain />

            {/* NAV — fixed top bar */}
            <Nav items={navItems} />

            {/* The current page */}
            {children}

            {/* FOOTER */}
            <Footer items={getFooterItems()} />

            {/* Loaded after hydration: live background, custom cursor, ⌘K palette */}
            <ClientEffects items={navItems} />
            <Toaster />
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
