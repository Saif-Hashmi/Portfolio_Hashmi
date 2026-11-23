/**
 * ============================================================================
 * CASE STUDIES — content for the SELECTED WORK section and the /work/[slug]
 * case study pages.
 * ============================================================================
 *
 * Case studies: NO company or client names,
 * real data or screenshots. Impact is qualitative — never invent numbers.
 *
 * HOW TO ADD / EDIT A CASE STUDY
 *  • Copy one object in the `caseStudies` array and change the text.
 *  • `slug` becomes the URL: /work/<slug>  (lowercase, dashes, unique).
 *  • `illustration` picks one of the generated wireframe drawings in
 *    src/components/work/CaseIllustration.tsx.
 *  • `architecture` draws the boxes-and-arrows diagram on the detail page:
 *    nodes are placed on a small grid (col 0–3, row 0–2); edges connect node ids.
 * ============================================================================
 */

export type IllustrationKind =
  | "status-wall"
  | "control-center"
  | "file-monitor"
  | "display-wall"
  | "storage-monitor";

export type ArchitectureNode = {
  id: string;
  label: string;
  /** Small second line, e.g. "Node.js / Express". */
  sub?: string;
  col: number;
  row: number;
};

export type CaseStudy = {
  slug: string;
  title: string;
  /** One line under the title in SELECTED WORK. */
  oneLiner: string;
  /** Short category shown in mono, e.g. "Real-time dashboard". */
  kind: string;
  stack: string[];
  /** Detail page — opening paragraph. */
  overview: string;
  /** Problem → What I built → Impact (spec format). */
  problem: string;
  built: string[];
  /** How the work was approached, step by step. */
  approach: { title: string; text: string }[];
  /** Qualitative outcome — no invented metrics. */
  impact: string[];
  architecture: { nodes: ArchitectureNode[]; edges: [string, string][] };
  illustration: IllustrationKind;
};

/*
 * EMPTY ON PURPOSE — the SELECTED WORK section, its nav/footer/⌘K links,
 * the /work/[slug] pages and their sitemap entries are all hidden while this
 * list is empty. To bring the section back, add case study objects here
 * (same shape as the CaseStudy type above). The earlier case studies can be
 * recovered from git history (any commit before "Remove job-related content").
 */
export const caseStudies: CaseStudy[] = [];

/** Finds a case study by its URL slug. */
export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}
