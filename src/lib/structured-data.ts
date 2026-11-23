/**
 * SEO — STRUCTURED DATA (JSON-LD) that tells Google who you are.
 *
 * Google reads these invisible blocks to understand the page: your name, job,
 * university, location, skills, profiles and certificates. This can show up
 * as richer search results and in the Google Knowledge panel.
 *
 * Builders (each returns a plain object, rendered by src/components/seo/JsonLd.tsx):
 *   • personSchema()        → Person (+ hasCredential for each certificate) — every page (root layout)
 *   • websiteSchema()       → WebSite — every page (root layout)
 *   • profilePageSchema()   → ProfilePage — home page
 *   • caseStudySchema(cs)   → CreativeWork — each /work/[slug] page
 *
 * All values come from src/config/site.ts and src/config/case-studies.ts.
 * Your employer is intentionally NOT included (no worksFor).
 * Test the output at https://search.google.com/test/rich-results
 */
import { isSet, site } from "@/config/site";
import type { CaseStudy } from "@/config/case-studies";

/** A JSON-LD object (any nested JSON). */
export type JsonLdObject = { [key: string]: unknown };

/* ===================== STRUCTURED DATA — HELPERS ===================== */
/** Absolute URL on this site, e.g. abs("/work/x") → "https://site.com/work/x". */
export function abs(pathname = "/"): string {
  return new URL(pathname, site.url).toString();
}

/** Stable ids so the blocks can reference each other. */
const ids = {
  person: abs("/#person"),
  website: abs("/#website"),
};

/** Turns "YYYY-MM" into "YYYY-MM-01" (a full date, as schema.org prefers). */
function toIsoDate(yyyyMm: string): string {
  return /^\d{4}-\d{2}$/.test(yyyyMm) ? `${yyyyMm}-01` : yyyyMm;
}

/** Every skill name from the SKILLS bento grid, without duplicates. */
function allSkills(): string[] {
  return [...new Set(site.skills.flatMap((cat) => cat.items.map((item) => item.name)))];
}

/* ===================== STRUCTURED DATA — PERSON ===================== */
/**
 * personSchema — you, as a schema.org Person.
 * @returns the Person object (with certificates as hasCredential)
 */
export function personSchema(): JsonLdObject {
  const education = site.experience.find((e) => e.kind === "education");
  const sameAs = [site.links.github, site.links.linkedin].filter(isSet);

  return {
    "@type": "Person",
    "@id": ids.person,
    name: site.name,
    alternateName: site.fullName,
    jobTitle: site.jobTitle,
    description: site.seo.description,
    url: abs("/"),
    image: site.about.portrait.hasPhoto ? abs(site.about.portrait.src) : abs("/opengraph-image"),
    ...(isSet(site.links.email) ? { email: `mailto:${site.links.email}` } : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: site.location.city,
      addressCountry: "PK",
    },
    ...(education
      ? {
          alumniOf: {
            "@type": "CollegeOrUniversity",
            name: education.org,
            address: { "@type": "PostalAddress", addressLocality: education.location ?? site.location.city, addressCountry: "PK" },
          },
        }
      : {}),
    sameAs,
    knowsAbout: allSkills(),
    // CERTIFICATES → one credential each (empty list = field left out).
    ...(site.certificates.length > 0
      ? {
          hasCredential: site.certificates.map((cert) => ({
            "@type": "EducationalOccupationalCredential",
            name: cert.title,
            credentialCategory: "certificate",
            dateCreated: toIsoDate(cert.issueDate),
            recognizedBy: { "@type": "Organization", name: cert.issuer },
            ...(cert.verifyUrl ? { url: cert.verifyUrl } : {}),
            ...(cert.credentialId ? { identifier: cert.credentialId } : {}),
            ...(cert.skills.length > 0 ? { competencyRequired: cert.skills } : {}),
          })),
        }
      : {}),
  };
}

/* ===================== STRUCTURED DATA — WEBSITE ===================== */
/** websiteSchema — the website itself, published by you. */
export function websiteSchema(): JsonLdObject {
  return {
    "@type": "WebSite",
    "@id": ids.website,
    url: abs("/"),
    name: site.name,
    description: site.seo.description,
    inLanguage: "en",
    publisher: { "@id": ids.person },
  };
}

/* ===================== STRUCTURED DATA — PROFILE PAGE (home) ===================== */
/** profilePageSchema — marks the home page as your profile page. */
export function profilePageSchema(): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": abs("/#profilepage"),
    url: abs("/"),
    name: site.seo.defaultTitle,
    inLanguage: "en",
    isPartOf: { "@id": ids.website },
    mainEntity: { "@id": ids.person },
  };
}

/* ===================== STRUCTURED DATA — CASE STUDY ===================== */
/**
 * caseStudySchema — one SELECTED WORK case study as a CreativeWork.
 * @param study - the case study from src/config/case-studies.ts
 */
export function caseStudySchema(study: CaseStudy): JsonLdObject {
  const url = abs(`/work/${study.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}#casestudy`,
    url,
    name: study.title,
    headline: `${study.title} — Case Study`,
    description: study.oneLiner,
    abstract: study.overview,
    genre: study.kind,
    keywords: study.stack.join(", "),
    image: `${url}/opengraph-image`,
    inLanguage: "en",
    author: { "@id": ids.person },
    creator: { "@id": ids.person },
    isPartOf: { "@id": ids.website },
  };
}

/* ===================== STRUCTURED DATA — SITE-WIDE GRAPH ===================== */
/** The Person + WebSite pair, linked together (added to every page). */
export function siteGraphSchema(): JsonLdObject {
  return { "@context": "https://schema.org", "@graph": [personSchema(), websiteSchema()] };
}
