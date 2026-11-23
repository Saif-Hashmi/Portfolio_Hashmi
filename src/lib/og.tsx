/**
 * SEO — SOCIAL PREVIEW IMAGES (OG images), shared design.
 *
 * The 1200×630 picture shown when your link is shared on LinkedIn, X/Twitter,
 * WhatsApp, Slack, etc. Used by:
 *   • src/app/opengraph-image.tsx            → home page (your name + role)
 *   • src/app/work/[slug]/opengraph-image.tsx → each case study (its title)
 *
 * Style: the dark "Editorial Night" theme: near-black background, faint
 * amber glow, big Instrument Serif headline, mono labels, a short amber line.
 * Your round portrait appears top-left once `about.portrait.hasPhoto` is true
 * in src/config/site.ts (otherwise the SH monogram is shown).
 *
 * The images are drawn at BUILD time by next/og (Satori). Satori only supports
 * a subset of CSS (flexbox, no grid), and every <div> with more than one child
 * needs `display: "flex"`.
 *
 * HOW TO CHANGE: colors → src/config/brand.ts; fonts → src/assets/og-fonts/;
 * layout → the OgCard component below.
 */
import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ReactNode } from "react";
import { site } from "@/config/site";
import { brandDark as c } from "@/config/brand";
import { MONOGRAM_PATHS } from "@/components/ui/Monogram";

/* ===================== OG — SIZE ===================== */
/** Standard Open Graph image size (works on every platform). */
export const OG_SIZE = { width: 1200, height: 630 } as const;

/* ===================== OG — FONTS ===================== */
type OgFont = { name: string; data: Buffer; weight: 400; style: "normal" | "italic" };

/**
 * Loads the font files from src/assets/og-fonts.
 * @returns the font list in the format ImageResponse expects
 */
export async function loadOgFonts(): Promise<OgFont[]> {
  const dir = path.join(process.cwd(), "src/assets/og-fonts");
  const [serif, serifItalic, mono] = await Promise.all([
    readFile(path.join(dir, "InstrumentSerif-Regular.woff")),
    readFile(path.join(dir, "InstrumentSerif-Italic.woff")),
    readFile(path.join(dir, "GeistMono-Regular.woff")),
  ]);
  return [
    { name: "Serif", data: serif, weight: 400, style: "normal" },
    { name: "Serif", data: serifItalic, weight: 400, style: "italic" },
    { name: "Mono", data: mono, weight: 400, style: "normal" },
  ];
}

/* ===================== OG — PORTRAIT ===================== */
/**
 * Reads /public/images/avatar.jpg (square crop) as a data URL (only when hasPhoto is true).
 * @returns "data:image/jpeg;base64,…" or null when there's no photo
 */
export async function loadPortraitDataUrl(): Promise<string | null> {
  const { portrait } = site.about;
  if (!portrait.hasPhoto) return null;
  try {
    const file = await readFile(path.join(process.cwd(), "public", portrait.avatarSrc));
    const type = portrait.avatarSrc.endsWith(".png") ? "image/png" : "image/jpeg";
    return `data:${type};base64,${file.toString("base64")}`;
  } catch {
    return null;
  }
}

/** The site's domain without "https://", e.g. "saifhashmi.dev". */
export function siteHost(): string {
  try {
    return new URL(site.url).host;
  } catch {
    return site.url;
  }
}

/* ===================== OG — SHARED STYLES ===================== */
const mono = {
  fontFamily: "Mono",
  fontSize: 22,
  letterSpacing: "0.14em",
  textTransform: "uppercase" as const,
  color: c.fgSecondary,
};

type OgCardProps = {
  /** Small mono label top-right, e.g. "Portfolio" or "Case study 01 / 05". */
  eyebrow: string;
  /** The big serif headline. For several lines pass an ARRAY of <div style={{display:"flex"}}>
   *  (one per line) — not a <>fragment</>, which Satori would lay out as a single row. */
  headline: ReactNode;
  /** Headline font size in px (smaller for long case-study titles). */
  headlineSize?: number;
  /** One line under the headline. */
  subline?: string;
  /** Bottom-right mono text (e.g. stack or location). */
  footnote?: string;
  /** Portrait data URL from loadPortraitDataUrl(), or null for the monogram. */
  portrait: string | null;
};

/**
 * OgCard — the full 1200×630 preview layout (pass to `new ImageResponse(...)`).
 */
export function OgCard({ eyebrow, headline, headlineSize = 112, subline, footnote, portrait }: OgCardProps) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        backgroundColor: c.bg,
        // Faint amber + indigo glows, like the live background fog.
        backgroundImage:
          "radial-gradient(circle at 88% 8%, rgba(242,165,65,0.20), transparent 42%), radial-gradient(circle at 6% 100%, rgba(92,98,214,0.14), transparent 45%)",
        color: c.fg,
      }}
    >
      {/* Top row: avatar/monogram + name ··· eyebrow */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {portrait ? (
            // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>
            <img src={portrait} width={64} height={64} alt="" style={{ borderRadius: 999, objectFit: "cover", border: `1px solid ${c.line}` }} />
          ) : (
            <svg width="56" height="56" viewBox="0 0 48 48" fill="none" stroke={c.fg} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d={MONOGRAM_PATHS.s} />
              <path d={MONOGRAM_PATHS.h} />
            </svg>
          )}
          <div style={{ ...mono, color: c.fg }}>{site.name}</div>
        </div>
        <div style={mono}>{eyebrow}</div>
      </div>

      {/* Middle: headline + subline */}
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            // Each child of `headline` is its own line, stacked top to bottom.
            display: "flex",
            flexDirection: "column",
            fontFamily: "Serif",
            fontSize: headlineSize,
            lineHeight: 1,
            letterSpacing: "-0.02em",
            maxWidth: 1050,
          }}
        >
          {headline}
        </div>
        {subline ? (
          <div style={{ marginTop: 28, fontFamily: "Serif", fontSize: 36, lineHeight: 1.25, color: c.fgSecondary, maxWidth: 980 }}>
            {subline}
          </div>
        ) : null}
      </div>

      {/* Bottom row: accent line + domain ··· footnote */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 96, height: 3, backgroundColor: c.accent }} />
          <div style={mono}>{siteHost()}</div>
        </div>
        {footnote ? <div style={mono}>{footnote}</div> : null}
      </div>
    </div>
  );
}
