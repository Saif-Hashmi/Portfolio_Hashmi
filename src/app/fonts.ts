/**
 * FONTS — loads the three typefaces used across the whole website.
 *
 * next/font downloads these at build time and serves them from our own domain
 * (no Google request at runtime, no layout shift). Each font is exposed as a
 * CSS variable that src/styles/globals.css plugs into --font-serif / -sans / -mono.
 *
 *  • Instrument Serif → headlines & big display text (regular + italic)
 *  • Geist Sans       → body text and UI
 *  • Geist Mono       → labels, numbers, metadata ("01 — ABOUT")
 *
 * HOW TO CHANGE A FONT
 *  1. Import a different font from "next/font/google" below.
 *  2. Keep the same `variable` name so the rest of the site picks it up.
 */
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";

/* Display serif — used for h1/h2/h3 and the italic emphasis words. */
export const fontSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-serif-loaded",
  // The hero headline is the LCP element, so this font is preloaded.
  preload: true,
});

/* Body / UI sans-serif. */
export const fontSans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans-loaded",
});

/* Monospace for labels and numbers. Not critical for first paint. */
export const fontMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono-loaded",
  preload: false,
});

/** All font CSS-variable classes, joined — put this on <html>. */
export const fontVariables = `${fontSerif.variable} ${fontSans.variable} ${fontMono.variable}`;
