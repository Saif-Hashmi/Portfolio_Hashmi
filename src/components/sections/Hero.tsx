/**
 * HERO SECTION — the first screen visitors see (100vh).
 *
 * Shows: avatar + "Available for…" status pill, the huge 3-line serif
 * headline, a one-sentence sub-headline, the two CTAs, social links, and a
 * bottom row with location · live local time · "Scroll" indicator.
 *
 * Edit the text in src/config/site.ts → hero (headline, subheadline, status, CTA labels).
 * Headline formatting: *italic*, **accent phrase** (use accent on ONE phrase).
 *
 * Animation: each headline line slides up from a mask, 80ms apart; the rest
 * fades up after it (CSS in globals.css → "HERO HEADLINE REVEAL"). It waits for
 * the intro preloader on first visits. Server component: all text is in the HTML.
 */
import type { CSSProperties } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { showSelectedWork, site } from "@/config/site";
import { getResumeLink } from "@/lib/resume";
import { Avatar } from "@/components/ui/Avatar";
import { buttonClass } from "@/components/ui/Button";
import { LocalTime } from "@/components/ui/LocalTime";
import { Magnetic } from "@/components/ui/MagneticButton";
import { RichText } from "@/components/ui/RichText";
import { SocialLinks } from "@/components/ui/SocialLinks";

/** Style helper: delay for the fade-up items (ms). */
const fade = (ms: number) => ({ "--fade-delay": `${ms}ms` }) as CSSProperties;

/** Hero */
export function Hero() {
  const { hero } = site;
  const resume = getResumeLink();

  return (
    <section id="top" aria-labelledby="hero-title" className="relative">
      {/* ===================== HERO — 12-COLUMN GRID LINES (light theme only) ===================== */}
      <div aria-hidden="true" className="container-site pointer-events-none absolute inset-0">
        <div className="grid h-full grid-cols-12">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="border-l border-(--hero-grid-line) last:border-r" />
          ))}
        </div>
      </div>

      <div className="container-site relative flex min-h-[100svh] flex-col pt-[calc(var(--nav-height)+clamp(24px,5vh,64px))] pb-8">
        {/* ===================== HERO — STATUS PILL ===================== */}
        <div className="hero-fade flex items-center gap-3" style={fade(200)}>
          <Avatar size={40} />
          <p className="border-line label-mono text-fg-secondary inline-flex items-center gap-2.5 rounded-full border bg-(--glass) px-3.5 py-2 backdrop-blur-sm">
            {hero.status.available && <span className="pulse-dot" aria-hidden="true" />}
            {hero.status.text}
          </p>
        </div>

        {/* ===================== HERO — HEADLINE + SUB + CTAs (vertically centered) ===================== */}
        <div className="flex flex-1 flex-col justify-center py-10">
          {/* The big serif headline — the page's only <h1> (also the LCP element) */}
          <h1
            id="hero-title"
            data-cursor="invert"
            className="text-(length:--text-hero) leading-[0.95] tracking-[-0.02em]"
          >
            {hero.headline.map((line, i) => (
              <span key={line} className="hero-line" style={{ "--line-index": i } as CSSProperties}>
                <span>
                  <RichText text={line} />
                </span>
              </span>
            ))}
          </h1>

          <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:items-end">
            {/* Sub-headline */}
            <p
              className="hero-fade text-fg-secondary prose-measure text-(length:--text-body-lg) lg:col-span-5"
              style={fade(550)}
            >
              {hero.subheadline}
            </p>

            {/* CTAs: primary (magnetic) + résumé (ghost) */}
            <div className="hero-fade flex flex-wrap items-center gap-3 lg:col-span-7 lg:justify-end" style={fade(650)}>
              <Magnetic>
                {/* Goes to SELECTED WORK, or to PROJECTS while that section is hidden */}
                <a href={showSelectedWork() ? "#work" : "#projects"} className={buttonClass("primary")}>
                  {hero.primaryCta}
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="transition-transform duration-(--dur-base) ease-(--ease-out) group-hover:translate-x-1"
                  />
                </a>
              </Magnetic>
              {/* Résumé: downloads the PDF, or goes to CONTACT while there's no PDF yet */}
              <a href={resume.href} download={resume.download} className={buttonClass("ghost")}>
                {hero.secondaryCta}
                <ArrowDown size={16} aria-hidden="true" />
              </a>
              <SocialLinks className="ml-1" />
            </div>
          </div>
        </div>

        {/* ===================== HERO — BOTTOM ROW: location · time · scroll ===================== */}
        <div className="hero-fade border-line label-mono text-fg-secondary flex items-center justify-between border-t pt-5" style={fade(800)}>
          <p>
            {site.location.short} · <LocalTime />
          </p>
          <a href="#about" className="hover:text-fg flex items-center gap-3 transition-colors" aria-label="Scroll to About">
            Scroll
            {/* Animated scroll line */}
            <span aria-hidden="true" className="scroll-cue" />
          </a>
        </div>
      </div>
    </section>
  );
}
