/**
 * RÉSUMÉ — the /resume page. A short, shareable link to your CV.
 *
 *  • Opening yoursite.com/resume shows the PDF in the browser; saving it uses
 *    the proper file name ("Saif-Hashmi-Resume.pdf").
 *  • The NAV "Resume ↓", HERO "Download résumé" and ⌘K palette buttons link
 *    to the PDF directly with a `download` attribute, so they download it.
 *  • Built once at deploy time (static). Until the PDF exists, /resume
 *    redirects to the CONTACT section (/#contact) — and so do the buttons
 *    (see getResumeLink in src/lib/resume.ts).
 *
 * HOW TO CHANGE: the file path/name are in src/config/site.ts → links.
 */
import { readFile } from "node:fs/promises";
import { site } from "@/config/site";
import { RESUME_FALLBACK_HREF, resumeExists, resumeFilePath } from "@/lib/resume";

export const dynamic = "force-static";

/** GET /resume — returns the PDF (or sends visitors to CONTACT while it's missing). */
export async function GET() {
  if (!resumeExists()) {
    // 307 = temporary: once you add the PDF and redeploy, /resume serves it.
    // A relative Location keeps visitors on whatever domain they used.
    return new Response(null, { status: 307, headers: { Location: RESUME_FALLBACK_HREF } });
  }

  const pdf = await readFile(resumeFilePath());
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      // "inline" = open in the browser; the filename is used when saving.
      "Content-Disposition": `inline; filename="${site.links.resumeFileName}"`,
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
