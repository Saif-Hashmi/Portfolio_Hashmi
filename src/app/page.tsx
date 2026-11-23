/**
 * HOME PAGE — TEMPORARY "LAYOUT SHELL PREVIEW" (Phase 2).
 *
 * Lets you test the NAV (hide on scroll, glass, active underline), the
 * command palette, smooth scroll, cursor states and the FOOTER.
 * In Phase 4 it is replaced with the real sections (HERO, ABOUT, SKILLS, ...).
 */
import { RichText } from "@/components/ui/RichText";
import { Magnetic } from "@/components/ui/MagneticButton";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { site } from "@/config/site";

/* Placeholder sections so every NAV link has a target. */
const PLACEHOLDERS = [
  { id: "about", title: "About" },
  { id: "work", title: "Selected Work" },
  { id: "projects", title: "Projects" },
  { id: "experience", title: "Experience" },
  { id: "contact", title: "Contact" },
];

export default function HomePage() {
  return (
    <main id="main">
      {/* ===================== HERO PREVIEW (id="top" → nav glass starts after it) ===================== */}
      <section id="top" className="relative" aria-labelledby="preview-title">
        {/* 12-column hairline grid (light theme only) */}
        <div aria-hidden="true" className="container-site pointer-events-none absolute inset-0">
          <div className="grid h-full grid-cols-12">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="border-l border-(--hero-grid-line) last:border-r" />
            ))}
          </div>
        </div>

        <div className="container-site relative flex min-h-[100svh] flex-col justify-center gap-10 pt-(--nav-height) pb-16">
          <p className="label-mono text-fg-secondary">00 — Layout shell preview</p>
          {/* data-cursor="invert" → the cursor becomes an inverting disc over the headline */}
          <h1
            id="preview-title"
            data-cursor="invert"
            className="text-(length:--text-hero) leading-[0.95] tracking-[-0.02em]"
          >
            {site.hero.headline.map((line) => (
              <span key={line} className="block">
                <RichText text={line} />
              </span>
            ))}
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            <Magnetic>
              <a
                href="#work"
                className="bg-btn text-btn-fg hover:bg-btn-hover inline-block rounded-full px-6 py-3.5 text-sm font-medium transition-colors duration-(--dur-base)"
              >
                {site.hero.primaryCta}
              </a>
            </Magnetic>
            <SocialLinks />
          </div>
        </div>
      </section>

      {/* ===================== PLACEHOLDER SECTIONS ===================== */}
      {PLACEHOLDERS.map((p, i) => (
        <section
          key={p.id}
          id={p.id}
          aria-labelledby={`${p.id}-title`}
          className="container-site border-line flex min-h-[80vh] flex-col justify-center gap-8 border-t py-24"
        >
          <p className="label-mono text-accent-ink">
            {String(i + 2).padStart(2, "0")} — {p.title}
          </p>
          <h2 id={`${p.id}-title`} className="text-(length:--text-h2)">
            {p.title} <em className="text-fg-secondary italic">— coming in Phase 4</em>
          </h2>
          {/* Hover this card → cursor shows a "View" label */}
          <div
            data-cursor="View"
            className="border-line bg-surface rounded-card text-fg-secondary grid h-48 max-w-md place-items-center border"
          >
            Hover me — cursor label test
          </div>
        </section>
      ))}
    </main>
  );
}
