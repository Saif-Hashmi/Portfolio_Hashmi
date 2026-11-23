/**
 * SECTION — shared wrapper + heading used by every home-page section, so they
 * all share the same spacing, label style and heading scale.
 *
 *   <Section id="about" index="02" label="About" title="...">…</Section>
 *
 * Renders:  <section id aria-labelledby>  →  "02 — ABOUT" label  →  <h2> title
 * HOW TO CHANGE spacing between sections: --section-gap in globals.css.
 */
import type { ReactNode } from "react";
import { cn, revealDelay } from "@/lib/utils";
import { RichText } from "./RichText";
import { SectionLabel } from "./SectionLabel";

type SectionProps = {
  /** id used by the NAV links, e.g. "about". */
  id: string;
  /** Two-digit number shown in the label, e.g. "02". */
  index: string;
  /** Label text, e.g. "About". */
  label: string;
  /** Optional suffix after the label, e.g. "(4)". */
  labelSuffix?: string;
  /** Heading (supports *italic* / **accent**). */
  title: string;
  /** Optional line under the heading, right side on desktop. */
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Section — consistent section shell with label + h2. */
export function Section({ id, index, label, labelSuffix, title, intro, children, className }: SectionProps) {
  const headingId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={headingId} className={cn("scroll-mt-8 pt-(--section-gap)", className)}>
      <div className="container-site">
        {/* Section header: label + heading (+ optional intro text) */}
        <header className="mb-14 grid gap-6 lg:mb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel index={index} label={label} suffix={labelSuffix} className="mb-6" />
            <h2 id={headingId} data-reveal className="text-(length:--text-h2)">
              <RichText text={title} />
            </h2>
          </div>
          {intro && (
            <div
              data-reveal
              style={revealDelay(120)}
              className="text-fg-secondary prose-measure lg:col-span-4 lg:col-start-9"
            >
              {intro}
            </div>
          )}
        </header>
        {children}
      </div>
    </section>
  );
}
