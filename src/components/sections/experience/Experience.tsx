/**
 * EXPERIENCE SECTION — "Experience & Education" as a vertical timeline.
 *
 * Entries: src/config/site.ts → experience (work + education) and coursework
 * (shown under the education entry). Your employer is never named.
 * The self-drawing line: ./TimelineLine.tsx.
 * Certificates are NOT here — they have their own section (CERTIFICATES).
 */
import { Briefcase, GraduationCap } from "lucide-react";
import { site } from "@/config/site";
import { revealDelay } from "@/lib/utils";
import { Section } from "@/components/ui/Section";
import { Tag } from "@/components/ui/Tag";
import { TimelineLine } from "./TimelineLine";

/** Experience */
export function Experience({ index }: { index: string }) {
  return (
    <Section
      id="experience"
      index={index}
      label="Experience"
      title="Where I've been *building* and *learning*."
    >
      <div className="lg:grid lg:grid-cols-12">
        <div className="lg:col-span-10 lg:col-start-2">
          <TimelineLine>
            <ol className="flex flex-col gap-16">
              {site.experience.map((item, i) => {
                const Icon = item.kind === "work" ? Briefcase : GraduationCap;
                return (
                  <li key={`${item.org}-${item.role}`} className="relative grid gap-4 pl-12 lg:grid-cols-10 lg:gap-8">
                    {/* Timeline dot */}
                    <span
                      aria-hidden="true"
                      className="border-accent bg-bg absolute top-1.5 left-0 grid size-[15px] place-items-center rounded-full border"
                    >
                      <span className="bg-accent size-[5px] rounded-full" />
                    </span>

                    {/* ===================== EXPERIENCE — DATES + TYPE ===================== */}
                    <div data-reveal className="lg:col-span-3">
                      <p className="label-mono text-fg">
                        {item.start} — {item.end}
                      </p>
                      <p className="label-mono text-fg-secondary mt-2 inline-flex items-center gap-2">
                        <Icon size={13} aria-hidden="true" />
                        {item.kind === "work" ? "Work" : "Education"}
                      </p>
                    </div>

                    {/* ===================== EXPERIENCE — DETAILS ===================== */}
                    <div data-reveal style={revealDelay(100 + i * 40)} className="lg:col-span-7">
                      <h3 className="text-(length:--text-h3)">{item.role}</h3>
                      <p className="text-fg-secondary mt-2">
                        {item.org}
                        {item.location && <span className="text-fg-secondary"> · {item.location}</span>}
                      </p>
                      <p className="text-fg prose-measure mt-5 leading-relaxed">{item.summary}</p>

                      {item.bullets.length > 0 && (
                        <ul className="text-fg-secondary mt-5 flex flex-col gap-2.5">
                          {item.bullets.map((b) => (
                            <li key={b} className="flex gap-3">
                              <span aria-hidden="true" className="text-accent mt-[0.55em] block h-px w-3 shrink-0 bg-current" />
                              {b}
                            </li>
                          ))}
                        </ul>
                      )}

                      {item.tags.length > 0 && (
                        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
                          {item.tags.map((t) => (
                            <li key={t}>
                              <Tag>{t}</Tag>
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* Relevant coursework under the degree */}
                      {item.kind === "education" && site.coursework.length > 0 && (
                        <div className="mt-6">
                          <p className="label-mono text-fg-secondary mb-3">Relevant coursework</p>
                          <ul className="flex flex-wrap gap-2">
                            {site.coursework.map((c) => (
                              <li key={c}>
                                <Tag>{c}</Tag>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </TimelineLine>
        </div>
      </div>
    </Section>
  );
}
