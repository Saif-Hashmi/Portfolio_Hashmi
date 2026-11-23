/**
 * 404 PAGE — shown for any URL that doesn't exist (including unknown
 * /work/... slugs). The live background, NAV and FOOTER come from the root layout.
 *
 * HOW TO CHANGE the joke: edit the <p> below.
 */
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { caseStudies } from "@/config/case-studies";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { buttonClass } from "@/components/ui/Button";
import { fadeDelay } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn't exist.",
  robots: { index: false, follow: true },
};

/** NotFound */
export default function NotFound() {
  return (
    <main id="main" className="container-site flex min-h-[100svh] flex-col justify-center pt-(--nav-height) pb-16">
      <p className="hero-fade label-mono text-accent-ink" style={fadeDelay(100)}>
        Error 404 — Page not found
      </p>

      {/* The huge serif 404 */}
      <h1
        data-cursor="invert"
        className="mt-6 text-[clamp(9rem,32vw,26rem)] leading-[0.8] tracking-[-0.04em]"
      >
        <span className="hero-line">
          <span>
            4<em className="text-accent italic">0</em>4
          </span>
        </span>
      </h1>

      <p className="hero-fade mt-10 max-w-[30ch] font-serif text-[clamp(1.5rem,2.6vw,2.5rem)] leading-tight" style={fadeDelay(350)}>
        This page wandered off. <em className="text-fg-secondary italic">Probably automating something.</em>
      </p>

      <div className="hero-fade mt-12 flex flex-wrap items-center gap-4" style={fadeDelay(500)}>
        <TransitionLink href="/" className={buttonClass("primary")}>
          <ArrowLeft size={16} aria-hidden="true" className="transition-transform duration-(--dur-base) group-hover:-translate-x-1" />
          Back home
        </TransitionLink>
        {/* Only while there are case studies to read */}
        {caseStudies[0] && (
          <TransitionLink href={`/work/${caseStudies[0].slug}`} className={buttonClass("ghost")}>
            Or read a case study
          </TransitionLink>
        )}
      </div>
    </main>
  );
}
