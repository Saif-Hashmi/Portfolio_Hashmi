/**
 * SEO — CASE STUDY SOCIAL PREVIEW IMAGE (one per /work/[slug] page).
 *
 * Shows "Case study 01 / 05", the case study title, its one-liner and the
 * first few stack items. Text comes from src/config/case-studies.ts.
 * Shared design: src/lib/og.tsx.
 */
import { ImageResponse } from "next/og";
import { caseStudies, getCaseStudy } from "@/config/case-studies";
import { site } from "@/config/site";
import { OG_SIZE, OgCard, loadOgFonts, loadPortraitDataUrl } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = `Case study by ${site.name}`;

/* One image per case study, generated at build time. */
export function generateStaticParams() {
  return caseStudies.map((cs) => ({ slug: cs.slug }));
}

/**
 * Draws the preview image for one case study.
 * @param params - the URL's slug
 */
export default async function CaseStudyOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  const index = caseStudies.findIndex((c) => c.slug === slug);
  const [fonts, portrait] = await Promise.all([loadOgFonts(), loadPortraitDataUrl()]);
  const pad = (n: number) => String(n).padStart(2, "0");

  return new ImageResponse(
    (
      <OgCard
        eyebrow={study ? `Case study ${pad(index + 1)} / ${pad(caseStudies.length)}` : "Case study"}
        portrait={portrait}
        headline={<span>{study?.title ?? site.name}</span>}
        headlineSize={study && study.title.length > 28 ? 88 : 112}
        subline={study?.oneLiner}
        footnote={study?.stack.slice(0, 3).join(" · ")}
      />
    ),
    { ...size, fonts },
  );
}
