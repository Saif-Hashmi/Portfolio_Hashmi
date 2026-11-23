/**
 * CONTACT EMAILS — colors and fonts for the two emails the CONTACT form sends.
 *
 * Why hex values here? Email apps (Gmail, Outlook…) don't support CSS
 * variables, so the emails can't read the site's tokens in
 * src/styles/globals.css. These values mirror the dark "Editorial Night"
 * theme by hand — if you change the site's dark-theme colors, update them here
 * too. This is the ONLY place outside globals.css with hard-coded colors.
 */

/* ===================== EMAIL — COLORS (mirror the dark theme) ===================== */
export const emailColors = {
  /** Page background behind the card (--bg) */
  bg: "#0A0A0B",
  /** The card itself (--surface) */
  surface: "#111113",
  /** Hairline borders and dividers (--line, made solid for email) */
  line: "#232326",
  /** Headlines and body text (--fg) */
  fg: "#EDEAE4",
  /** Labels and secondary text (--fg-secondary) */
  fgSecondary: "#9A968F",
  /** Accent: links, the small rule, highlight word (--accent) */
  accent: "#F2A541",
} as const;

/* ===================== EMAIL — FONTS ===================== */
/* Email apps rarely load web fonts, so each stack ends in a safe system font. */
export const emailFonts = {
  serif: "'Instrument Serif', Georgia, 'Times New Roman', serif",
  sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
  mono: "'Geist Mono', 'JetBrains Mono', Menlo, Consolas, monospace",
} as const;
