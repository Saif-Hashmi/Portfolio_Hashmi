/**
 * ABOUT SECTION — portrait on the left, three paragraphs on the right, then
 * the stat strip and the "Currently" card.
 *
 * Text: src/config/site.ts → about (heading, paragraphs, currently, startedCodingYear).
 * Portrait effects: ./Portrait.tsx.
 *
 * Stat strip — no invented numbers:
 *   • years coding     → computed from about.startedCodingYear (hidden while empty)
 *   • projects on GitHub → live count from the GitHub API (same data as PROJECTS)
 *   • technologies     → counted from the SKILLS lists
 *   • ∞ curiosity
 */
import { isSet, site } from "@/config/site";
import { getProjects } from "@/lib/github";
import { revealDelay } from "@/lib/utils";
import { Counter } from "@/components/ui/Counter";
import { Section } from "@/components/ui/Section";
import { Portrait } from "./Portrait";

/** About — async server component (needs the GitHub project count). */
export async function About({ index }: { index: string }) {
  const { about } = site;
  const { projects } = await getProjects();

  /* ===================== ABOUT — STAT STRIP DATA ===================== */
  const techCount = new Set(site.skills.flatMap((group) => group.items.map((item) => item.name))).size;
  const stats: { label: string; value: number | "∞" }[] = [];
  if (about.startedCodingYear) {
    stats.push({ label: "Years coding", value: Math.max(1, new Date().getFullYear() - about.startedCodingYear) });
  }
  stats.push({ label: "Projects on GitHub", value: projects.length });
  stats.push({ label: "Technologies", value: techCount });
  stats.push({ label: "Curiosity", value: "∞" });

  /* "Currently" rows — any still set to TODO_ are hidden. */
  const currently = [
    { label: "Learning", value: about.currently.learning },
    { label: "Building", value: about.currently.building },
    { label: "Reading", value: about.currently.reading },
  ].filter((row) => isSet(row.value));

  return (
    <Section id="about" index={index} label="About" title={about.heading}>
      <div className="grid gap-16 lg:grid-cols-12 lg:gap-8">
        {/* ===================== ABOUT — PORTRAIT ===================== */}
        <div className="lg:col-span-5">
          <Portrait />
        </div>

        {/* ===================== ABOUT — PARAGRAPHS ===================== */}
        <div className="flex flex-col gap-6 lg:col-span-6 lg:col-start-7 lg:pt-6">
          {about.paragraphs.map((text, i) => (
            <p
              key={i}
              data-reveal
              style={revealDelay(i * 90)}
              className={
                i === 0
                  ? "text-fg prose-measure text-(length:--text-body-lg) leading-relaxed"
                  : "text-fg-secondary prose-measure leading-relaxed"
              }
            >
              {text}
            </p>
          ))}

          {/* ===================== ABOUT — "CURRENTLY" CARD ===================== */}
          {currently.length > 0 && (
            <div data-reveal style={revealDelay(280)} className="border-line bg-surface/70 rounded-card mt-4 border p-6 backdrop-blur-sm">
              <p className="label-mono text-fg-secondary mb-4">Currently</p>
              <dl>
              {currently.map((row) => (
                <div key={row.label} className="border-line grid grid-cols-[96px_1fr] gap-4 border-t py-3 first-of-type:border-t-0 first-of-type:pt-0">
                  <dt className="label-mono text-accent-ink pt-1">{row.label}</dt>
                  <dd className="text-fg">{row.value}</dd>
                </div>
              ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* ===================== ABOUT — STAT STRIP (animated count-up) ===================== */}
      <dl className="border-line mt-24 grid grid-cols-2 border-t lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            data-reveal
            style={revealDelay(i * 80)}
            className="border-line flex flex-col gap-2 border-b py-8 pr-6 lg:border-b-0 lg:not-first:border-l lg:not-first:pl-8"
          >
            {/* <dt> must come first in HTML; CSS `order` shows the number on top */}
            <dt className="label-mono text-fg-secondary order-2">{stat.label}</dt>
            <dd className="order-1 font-serif text-[clamp(3rem,5vw,4.5rem)] leading-none">
              {stat.value === "∞" ? <span className="text-accent italic">∞</span> : <Counter value={stat.value} />}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
