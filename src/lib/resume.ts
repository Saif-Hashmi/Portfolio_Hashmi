/**
 * RÉSUMÉ — helpers for the PDF at /public/resume/Saif-Hashmi-Resume.pdf.
 *
 * Used by the /resume page (src/app/resume/route.ts), the sitemap, and the
 * Resume buttons (NAV, HERO, ⌘K palette — via getResumeLink below).
 * The file path and download name come from src/config/site.ts → links.resume
 * and links.resumeFileName.
 *
 * HOW TO REPLACE YOUR RÉSUMÉ: overwrite the PDF in /public/resume with the
 * same file name, then redeploy.
 */
import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import { site } from "@/config/site";

/** Full path on disk to the résumé PDF. */
export function resumeFilePath(): string {
  return path.join(process.cwd(), "public", site.links.resume);
}

/** true when the PDF has been added to /public/resume. */
export function resumeExists(): boolean {
  return existsSync(resumeFilePath());
}

/** Where the CONTACT section lives — used while there's no résumé PDF yet. */
export const RESUME_FALLBACK_HREF = "/#contact";

/**
 * What every "Resume" button should do (NAV, HERO, ⌘K palette).
 *  • PDF exists  → link to the file + `download` (saves "Saif-Hashmi-Resume.pdf")
 *  • PDF missing → link to the CONTACT section instead (no broken download)
 */
export type ResumeLink = { href: string; download?: string };

/** @returns the link for the Resume buttons (checked when the page is built). */
export function getResumeLink(): ResumeLink {
  return resumeExists()
    ? { href: site.links.resume, download: site.links.resumeFileName }
    : { href: RESUME_FALLBACK_HREF };
}
