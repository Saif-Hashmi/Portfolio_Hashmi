/**
 * RÉSUMÉ — helpers for the PDF at /public/resume/Saif-Hashmi-Resume.pdf.
 *
 * Used by the /resume page (src/app/resume/route.ts) and the sitemap.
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
