/**
 * CASE STUDY PAGE — /work/[slug] (one page per SELECTED WORK case study).
 *
 * Layout: back link + "Case study 01 / 05" → huge title + one-liner + facts →
 * big illustration → Overview, Problem, What I built, Approach, Architecture
 * (diagram), Stack, Outcome → "Next case study →".
 *
 * All text comes from src/config/case-studies.ts. Pages are generated at
 * build time (static HTML); unknown slugs show the 404 page.
 * The diagram: src/components/work/ArchitectureDiagram.tsx.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { caseStudies, getCaseStudy } from "@/config/case-studies";
import { site } from "@/config/site";
import { fadeDelay, revealDelay } from "@/lib/utils";
import { baseOpenGraph, baseTwitter } from "@/lib/seo";
import { caseStudySchema } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { Tag } from "@/components/ui/Tag";
import { ArchitectureDiagram } from "@/components/work/ArchitectureDiagram";
import { CaseIllustration } from "@/components/work/CaseIllustration";

type PageProps = { params: Promise<{ slug: string }> };

/* Build one static page per case study; any other slug → 404. */
export const dynamicParams = false;
export function generateStaticParams() {
  return caseStudies.map((cs) => ({ slug: cs.slug }));
}

/* ===================== SEO — per-page title, description, canonical =====================
   The preview image comes from ./opengraph-image.tsx (one per case study). */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  const url = `/work/${study.slug}`;
  return {
    title: `${study.title} · Case Study`,
    description: study.oneLiner,
    alternates: { canonical: url },
    openGraph: { ...baseOpenGraph, type: "article", url, title: `${study.title} — Case Study by ${site.name}`, description: study.oneLiner },
    twitter: { ...baseTwitter, title: `${study.title} · Case Study`, description: study.oneLiner },
  };
}

/** One labelled block of the case study (label column + content column). */
function Block({ index, label, children, id }: { index: number; label: string; children: ReactNode; id: string }) {
  return (
    // grid-cols-1 (= minmax(0,1fr)) on phones: lets wide content like the
    // architecture diagram scroll inside its box instead of widening the page.
    <section aria-labelledby={id} className="border-line grid grid-cols-1 gap-6 border-t py-14 lg:grid-cols-12 lg:gap-8 lg:py-20">
      {/* Label column — sticks while you read on desktop */}
      <div className="lg:col-span-3">
        <h2 id={id} className="label-mono text-accent-ink font-mono lg:sticky lg:top-28">
          {String(index).padStart(2, "0")} — {label}
        </h2>
      </div>
      <div data-reveal className="lg:col-span-8 lg:col-start-5">
        {children}
      </div>
    </section>
  );
}

/** CaseStudyPage */
export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  const index = caseStudies.findIndex((c) => c.slug === study.slug);
  const next = caseStudies[(index + 1) % caseStudies.length] ?? caseStudies[0];
  const number = String(index + 1).padStart(2, "0");
  const total = String(caseStudies.length).padStart(2, "0");

  return (
    <main id="main">
      {/* SEO: this case study as a CreativeWork (invisible) */}
      <JsonLd data={caseStudySchema(study)} />

      <article>
        {/* ===================== CASE STUDY — HERO ===================== */}
        <header className="container-site pt-[calc(var(--nav-height)+clamp(40px,8vh,96px))]">
          <div className="hero-fade label-mono text-fg-secondary flex flex-wrap items-center justify-between gap-4" style={fadeDelay(100)}>
            <TransitionLink href="/#work" className="group hover:text-fg inline-flex items-center gap-2 transition-colors">
              <ArrowLeft size={14} aria-hidden="true" className="transition-transform duration-(--dur-base) group-hover:-translate-x-1" />
              All work
            </TransitionLink>
            <span>
              Case study {number} / {total} · {study.kind}
            </span>
          </div>

          <h1 data-cursor="invert" className="mt-12 max-w-[16ch] text-(length:--text-display) leading-[0.95] lg:mt-16">
            <span className="hero-line">
              <span>{study.title}</span>
            </span>
          </h1>

          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12">
            <p className="hero-fade text-fg-secondary text-(length:--text-body-lg) leading-relaxed lg:col-span-6" style={fadeDelay(350)}>
              {study.oneLiner}
            </p>

            {/* Quick facts */}
            <dl className="hero-fade grid grid-cols-2 gap-x-8 gap-y-6 lg:col-span-5 lg:col-start-8" style={fadeDelay(450)}>
              <div>
                <dt className="label-mono text-fg-secondary">Type</dt>
                <dd className="mt-1.5">Professional work</dd>
              </div>
              <div>
                <dt className="label-mono text-fg-secondary">Role</dt>
                <dd className="mt-1.5">Developer</dd>
              </div>
              <div>
                <dt className="label-mono text-fg-secondary">Category</dt>
                <dd className="mt-1.5">{study.kind}</dd>
              </div>
              <div>
                <dt className="label-mono text-fg-secondary">Code</dt>
                <dd className="mt-1.5 inline-flex items-center gap-1.5">
                  <Lock size={13} className="text-accent-ink" aria-hidden="true" /> Private
                </dd>
              </div>
            </dl>
          </div>

          {/* Big illustration (abstract — no real data) */}
          <div data-reveal="clip" className="border-line bg-surface/60 rounded-card mt-16 border p-4 backdrop-blur-sm sm:p-10 lg:mt-20">
            <CaseIllustration kind={study.illustration} label={`Abstract illustration of the ${study.title}`} />
          </div>
        </header>

        {/* ===================== CASE STUDY — BODY ===================== */}
        <div className="container-site mt-(--section-gap)">
          <Block index={1} label="Overview" id="overview">
            <p className="font-serif text-[clamp(1.5rem,2.4vw,2.25rem)] leading-snug">{study.overview}</p>
          </Block>

          <Block index={2} label="Problem" id="problem">
            <p className="text-fg-secondary prose-measure text-(length:--text-body-lg) leading-relaxed">{study.problem}</p>
          </Block>

          <Block index={3} label="What I built" id="built">
            <ul className="flex flex-col gap-4">
              {study.built.map((item) => (
                <li key={item} className="prose-measure flex gap-4 leading-relaxed">
                  <span aria-hidden="true" className="bg-accent mt-[0.75em] block h-px w-4 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </Block>

          <Block index={4} label="Approach" id="approach">
            <ol className="grid gap-8 sm:grid-cols-2">
              {study.approach.map((step, i) => (
                <li key={step.title} data-reveal style={revealDelay(i * 80)} className="border-line rounded-card bg-surface/60 border p-6 backdrop-blur-sm">
                  <span className="text-accent font-serif text-3xl italic">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 text-[1.5rem]">{step.title}</h3>
                  <p className="text-fg-secondary mt-2 leading-relaxed">{step.text}</p>
                </li>
              ))}
            </ol>
          </Block>

          <Block index={5} label="Architecture" id="architecture">
            <div className="border-line bg-surface/60 rounded-card border p-4 backdrop-blur-sm sm:p-8">
              <ArchitectureDiagram study={study} />
            </div>
            <p className="label-mono text-fg-secondary mt-4">Simplified — names and internals are generalised.</p>
          </Block>

          <Block index={6} label="Stack" id="stack">
            <ul className="flex flex-wrap gap-2">
              {study.stack.map((tech) => (
                <li key={tech}>
                  <Tag className="px-3.5 py-2 text-[12px]">{tech}</Tag>
                </li>
              ))}
            </ul>
          </Block>

          <Block index={7} label="Outcome" id="outcome">
            <ul className="flex flex-col gap-5">
              {study.impact.map((item) => (
                <li key={item} className="font-serif text-[clamp(1.375rem,2vw,1.875rem)] leading-snug">
                  <span className="text-accent mr-3" aria-hidden="true">
                    ✦
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <p className="text-fg-secondary mt-10 inline-flex items-start gap-2 text-sm">
              <Lock size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
              Professional work for a US-based enterprise software company (B2B integration / EDI platform). Code is
              private; illustrations are abstract and contain no real data.
            </p>
          </Block>
        </div>

        {/* ===================== CASE STUDY — NEXT ===================== */}
        {next && (
          <nav aria-label="Next case study" className="container-site mt-(--section-gap)">
            <TransitionLink
              href={`/work/${next.slug}`}
              data-cursor="Next"
              className="group border-line block border-t pt-10"
            >
              <span className="label-mono text-fg-secondary flex items-center gap-3">
                Next case study
                <ArrowRight size={14} aria-hidden="true" className="text-accent transition-transform duration-(--dur-base) group-hover:translate-x-1" />
              </span>
              <span className="group-hover:text-accent-ink mt-6 block font-serif text-(length:--text-display) leading-[0.95] tracking-[-0.02em] transition-colors duration-(--dur-slow)">
                {next.title}
              </span>
              <span className="text-fg-secondary mt-4 block max-w-[60ch]">{next.oneLiner}</span>
            </TransitionLink>
          </nav>
        )}
      </article>
    </main>
  );
}
