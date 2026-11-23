/**
 * SELECTED WORK SECTION — the 5 anonymized professional case studies as large,
 * alternating editorial rows: number, title, one-liner, stack tags and a
 * generated wireframe illustration. Each row opens /work/[slug].
 *
 * Content: src/config/case-studies.ts. Drawings: src/components/work/CaseIllustration.tsx.
 * Hover (desktop): illustration zooms to 1.04, arrow slides diagonally,
 * the frame border warms to the accent; cursor shows "View".
 */
import { ArrowUpRight, Lock } from "lucide-react";
import { caseStudies } from "@/config/case-studies";
import { cn, revealDelay } from "@/lib/utils";
import { Section } from "@/components/ui/Section";
import { Tag } from "@/components/ui/Tag";
import { CaseIllustration } from "@/components/work/CaseIllustration";
import { TransitionLink } from "@/components/layout/TransitionLink";

/** SelectedWork */
export function SelectedWork({ index }: { index: string }) {
  return (
    <Section
      id="work"
      index={index}
      label="Selected Work"
      title="Internal tools that make *invisible* work visible."
      intro={
        <p className="flex items-start gap-3">
          <Lock size={16} className="text-accent-ink mt-1 shrink-0" aria-hidden="true" />
          <span>
            Professional work — code is private. Built for a US-based enterprise software company (B2B
            integration / EDI platform). Illustrations are abstract, not real data.
          </span>
        </p>
      }
    >
      <ol className="flex flex-col gap-24 lg:gap-36">
        {caseStudies.map((cs, i) => {
          const flipped = i % 2 === 1; // alternate image left/right
          const number = String(i + 1).padStart(2, "0");
          return (
            <li key={cs.slug}>
              <TransitionLink
                href={`/work/${cs.slug}`}
                data-cursor="View"
                className="group grid items-center gap-8 lg:grid-cols-12 lg:gap-10"
                aria-label={`${cs.title} — read the case study`}
              >
                {/* ===================== WORK ROW — ILLUSTRATION ===================== */}
                <div
                  className={cn(
                    "lg:col-span-7",
                    flipped ? "lg:order-2 lg:col-start-6" : "lg:order-1",
                  )}
                >
                  <div
                    data-reveal="clip"
                    className="border-line bg-surface/60 rounded-card group-hover:border-accent/60 overflow-hidden border p-4 backdrop-blur-sm transition-colors duration-(--dur-slow) sm:p-8"
                  >
                    <div className="transition-transform duration-(--dur-slower) ease-(--ease-out) group-hover:scale-[1.04]">
                      <CaseIllustration kind={cs.illustration} label={`Abstract illustration of the ${cs.title}`} />
                    </div>
                  </div>
                </div>

                {/* ===================== WORK ROW — TEXT ===================== */}
                <div
                  className={cn(
                    "flex flex-col gap-5 lg:col-span-5",
                    flipped ? "lg:order-1 lg:col-start-1 lg:pr-6" : "lg:order-2 lg:pl-6",
                  )}
                >
                  <div data-reveal className="flex items-baseline gap-4">
                    <span className="text-accent font-serif text-5xl italic">{number}</span>
                    <span className="label-mono text-fg-secondary">{cs.kind}</span>
                  </div>
                  <h3 data-reveal style={revealDelay(60)} className="text-(length:--text-h3) lg:text-[clamp(1.75rem,2.6vw,2.75rem)]">
                    {cs.title}
                  </h3>
                  <p data-reveal style={revealDelay(120)} className="text-fg-secondary prose-measure">
                    {cs.oneLiner}
                  </p>
                  <ul data-reveal style={revealDelay(180)} className="flex flex-wrap gap-2" aria-label="Stack">
                    {cs.stack.map((tech) => (
                      <li key={tech}>
                        <Tag>{tech}</Tag>
                      </li>
                    ))}
                  </ul>
                  <span data-reveal style={revealDelay(240)} className="text-fg mt-2 inline-flex items-center gap-2 text-sm font-medium">
                    Read case study
                    {/* Arrow slides diagonally on hover */}
                    <ArrowUpRight
                      size={16}
                      aria-hidden="true"
                      className="text-accent transition-transform duration-(--dur-base) ease-(--ease-out) group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </span>
                </div>
              </TransitionLink>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
