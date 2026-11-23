/**
 * ROOT LAYOUT — wraps EVERY page of the website.
 *
 * It sets up:
 *  • the three fonts (src/app/fonts.ts) as CSS variables on <html>
 *  • the global styles + design tokens (src/styles/globals.css)
 *  • the light/dark theme system (no flash on load)
 *  • the "Skip to content" link for keyboard users
 *  • SEO: default title/description, Open Graph + Twitter cards, robots,
 *    Google Search Console verification, and the site-wide JSON-LD
 *    (Person + WebSite — src/lib/structured-data.ts). Preview image:
 *    src/app/opengraph-image.tsx. Icons: src/app/icon.svg, apple-icon.tsx.
 *  • the layout shell: NAV, FOOTER, smooth scroll (Lenis), scroll progress
 *    bar, film grain, toasts, and (loaded after hydration) the custom cursor
 *    and command palette
 *
 *  • the intro PRELOADER and the scroll-reveal system (HeadScript + RevealObserver)
 *  • the LIVE BACKGROUND: a CSS gradient rendered on the server, with the
 *    WebGL fog + particles fading in on top after hydration
 *
 * HOW TO CHANGE the title/description/keywords: src/config/site.ts → seo.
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
import { JsonLd } from "@/components/seo/JsonLd";
import { getFooterItems, getNavItems, site } from "@/config/site";
import { brandDark, brandLight } from "@/config/brand";
import { baseOpenGraph, baseTwitter } from "@/lib/seo";
import { getResumeLink } from "@/lib/resume";
import { siteGraphSchema } from "@/lib/structured-data";
import "@/styles/globals.css";

/* ===================== SEO — SITE-WIDE METADATA =====================
   Pages can override any of this (e.g. the case study pages set their own
   title, description, canonical URL and preview). */
const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION;

export const metadata: Metadata = {
  // All relative URLs (canonical, OG images) are made absolute with this.
  metadataBase: new URL(site.url),
  title: { default: site.seo.defaultTitle, template: site.seo.titleTemplate },
  description: site.seo.description,
  keywords: site.seo.keywords,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  category: "technology",
  formatDetection: { telephone: false, email: false, address: false },
  // Social previews (LinkedIn, WhatsApp, X…). Image: src/app/opengraph-image.tsx
  openGraph: {
    ...baseOpenGraph,
    type: "website",
    url: "/",
    title: site.seo.defaultTitle,
    description: site.seo.description,
  },
  twitter: { ...baseTwitter, title: site.seo.defaultTitle, description: site.seo.description },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  // Google Search Console: set NEXT_PUBLIC_GSC_VERIFICATION in .env / Vercel.
  ...(gscVerification ? { verification: { google: gscVerification } } : {}),
};

/* ===================== VIEWPORT + THEME COLOR =====================
   theme-color tints the browser UI (mobile address bar) to match each theme.
   Values come from src/config/brand.ts (same as --bg in globals.css). */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: brandDark.bg },
    { media: "(prefers-color-scheme: light)", color: brandLight.bg },
  ],
};

/**
 * RootLayout
 * @param children - the current page
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  // Section links shared by the NAV, FOOTER and command palette.
  const navItems = getNavItems();
  // Résumé buttons (NAV + ⌘K): the PDF, or CONTACT while it's missing.
  const resume = getResumeLink();

  return (
    // suppressHydrationWarning: next-themes sets data-theme on <html> before
    // React loads, which is expected and harmless.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Runs before paint: enables scroll reveals + decides on the intro preloader */}
        <HeadScript />
        {/* SEO: who you are (Person) + this website (WebSite), for Google */}
        <JsonLd data={siteGraphSchema()} />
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
            <Nav items={navItems} resume={resume} />

            {/* The current page */}
            {children}

            {/* FOOTER */}
            <Footer items={getFooterItems()} />

            {/* Loaded after hydration: live background, custom cursor, ⌘K palette */}
            <ClientEffects items={navItems} resume={resume} />
            <Toaster />
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
