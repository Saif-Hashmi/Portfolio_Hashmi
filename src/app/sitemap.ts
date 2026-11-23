/**
 * SEO — SITEMAP (/sitemap.xml). Lists every page so Google can find them all:
 * the home page, each SELECTED WORK case study (/work/[slug]), and the
 * résumé (/resume) once the PDF exists.
 *
 * Adding a case study in src/config/case-studies.ts adds it here automatically.
 * `lastModified` is the time of the latest build/deploy.
 */
import type { MetadataRoute } from "next";
import { caseStudies } from "@/config/case-studies";
import { abs } from "@/lib/structured-data";
import { resumeExists } from "@/lib/resume";

/** Builds the sitemap entries. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    { url: abs("/"), lastModified, changeFrequency: "weekly", priority: 1 },
    ...caseStudies.map((cs) => ({
      url: abs(`/work/${cs.slug}`),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...(resumeExists() ? [{ url: abs("/resume"), lastModified, changeFrequency: "monthly" as const, priority: 0.5 }] : []),
  ];
}
