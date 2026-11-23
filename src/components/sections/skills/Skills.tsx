/**
 * SKILLS SECTION — "Skills & Stack" as a bento grid of categories
 * (Languages, Frontend, Backend, Automation & AI, Databases, Cloud & Tools),
 * followed by the big technology MARQUEE.
 *
 * Each tile: title, one-line "how I use it", and tech logos with names.
 * Hover (desktop): a spotlight follows the cursor (SpotlightGrid.tsx + CSS below).
 * No progress bars or percentages — on purpose.
 *
 * Content: src/config/site.ts → skills and marquee.
 * HOW TO CHANGE TILE WIDTHS: edit SPANS below (12-column grid, desktop only).
 */
import { site } from "@/config/site";
import { revealDelay } from "@/lib/utils";
import { Marquee } from "@/components/ui/Marquee";
import { Section } from "@/components/ui/Section";
import { TechIcon } from "@/components/ui/TechIcon";
import { SpotlightGrid } from "./SpotlightGrid";

/* Desktop column spans for tiles 1–6 — asymmetric on purpose (rows: 7+5, 4+8, 4+8). */
const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-4", "lg:col-span-8", "lg:col-span-4", "lg:col-span-8"];

/** Skills */
export function Skills({ index }: { index: string }) {
  return (
    <>
      <Section
        id="skills"
        index={index}
        label="Skills & Stack"
        title="The *tools* I reach for, and how I use them."
        intro={<p>Fundamentals from university, practical depth from building tools people use every day.</p>}
      >
        {/* ===================== SKILLS — BENTO GRID ===================== */}
        <SpotlightGrid className="grid gap-3 md:grid-cols-2 lg:grid-cols-12">
          {site.skills.map((group, i) => (
            <li
              key={group.title}
              data-spotlight
              data-reveal
              style={revealDelay((i % 3) * 80)}
              className={`spotlight-tile border-line bg-surface/70 rounded-card group relative flex min-h-[240px] flex-col justify-between overflow-hidden border p-7 backdrop-blur-sm ${SPANS[i] ?? "lg:col-span-4"}`}
            >
              {/* Tile header: title + number */}
              <div className="relative">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-(length:--text-h3)">{group.title}</h3>
                  <span className="label-mono text-fg-secondary">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="text-fg-secondary mt-3 max-w-[44ch] text-[15px] leading-relaxed">{group.blurb}</p>
              </div>

              {/* Tech logos + names */}
              <ul className="relative mt-8 flex flex-wrap gap-2" aria-label={`${group.title} technologies`}>
                {group.items.map((item) => (
                  <li
                    key={item.name}
                    className="border-line bg-bg/40 text-fg-secondary group-hover:text-fg inline-flex items-center gap-2 rounded-full border py-1.5 pr-3.5 pl-2.5 text-[13px] transition-colors duration-(--dur-base)"
                  >
                    <TechIcon icon={item.icon} name={item.name} size={16} />
                    {item.name}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </SpotlightGrid>
      </Section>

      {/* ===================== SKILLS — TECHNOLOGY MARQUEE (full-bleed) ===================== */}
      <Marquee items={site.marquee} />
    </>
  );
}
