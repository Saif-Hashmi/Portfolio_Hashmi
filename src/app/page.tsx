/**
 * HOME PAGE — puts all the sections together, in order:
 *
 *   01 HERO → ABOUT → SKILLS (+ marquee) → SELECTED WORK (only if you have case studies) → PROJECTS →
 *   EXPERIENCE → CERTIFICATES (only if you have any) → SERVICES → CONTACT
 *   (FOOTER comes from the root layout.)
 *
 * Section numbers ("02 — ABOUT", …) are generated here automatically, so if a
 * section is hidden the numbering never has gaps.
 *
 * HOW TO REORDER OR REMOVE A SECTION: change the `sections` list below.
 * The data for PROJECTS is refreshed from GitHub at most once an hour (ISR).
 */
import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { profilePageSchema } from "@/lib/structured-data";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/about/About";
import { Skills } from "@/components/sections/skills/Skills";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Projects } from "@/components/sections/projects/Projects";
import { ProjectsSkeleton } from "@/components/sections/projects/ProjectsSkeleton";
import { Experience } from "@/components/sections/experience/Experience";
import { Certificates, getCertificates } from "@/components/sections/certificates/Certificates";
import { Services } from "@/components/sections/Services";
import { Contact } from "@/components/sections/contact/Contact";
import { Section } from "@/components/ui/Section";
import { showSelectedWork } from "@/config/site";

/* Re-generate this page in the background at most once per hour (GitHub data). */
export const revalidate = 3600;

/* SEO: the home page's canonical URL. Title/description/preview come from
   the root layout (src/app/layout.tsx) and src/config/site.ts → seo. */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Two-digit section number, e.g. 2 → "02". */
const pad = (n: number) => String(n).padStart(2, "0");

export default function HomePage() {
  const hasCertificates = getCertificates().list.length > 0;

  /* The sections after the HERO, in display order. Each gets its number. */
  const sections: { key: string; render: (index: string) => ReactNode }[] = [
    { key: "about", render: (i) => <About index={i} /> },
    { key: "skills", render: (i) => <Skills index={i} /> },
    ...(showSelectedWork() ? [{ key: "work", render: (i: string) => <SelectedWork index={i} /> }] : []),
    {
      key: "projects",
      render: (i) => (
        // While GitHub data loads (rare — normally pre-built), show card skeletons.
        <Suspense
          fallback={
            <Section id="projects" index={i} label="Projects" title="Open work, *straight* from GitHub.">
              <ProjectsSkeleton />
            </Section>
          }
        >
          <Projects index={i} />
        </Suspense>
      ),
    },
    { key: "experience", render: (i) => <Experience index={i} /> },
    ...(hasCertificates ? [{ key: "certificates", render: (i: string) => <Certificates index={i} /> }] : []),
    { key: "services", render: (i) => <Services index={i} /> },
    { key: "contact", render: (i) => <Contact index={i} /> },
  ];

  return (
    <main id="main">
      {/* SEO: marks this page as your profile page (invisible) */}
      <JsonLd data={profilePageSchema()} />

      {/* 01 — HERO (no label) */}
      <Hero />

      {/* 02 … — every other section, numbered in order */}
      {sections.map((section, i) => (
        <div key={section.key}>{section.render(pad(i + 2))}</div>
      ))}
    </main>
  );
}
