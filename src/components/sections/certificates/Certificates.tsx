/**
 * CERTIFICATES SECTION — gallery of certificates + the ACHIEVEMENTS strip.
 *
 * Data: src/config/site.ts → certificates and achievements.
 *   • Featured certificates are shown first.
 *   • Empty list → this whole section AND its nav link are hidden.
 *   • Header shows the count: "07 — CERTIFICATES (N)".
 * Gallery: ./CertificateGallery.tsx. Lightbox: src/components/ui/lightbox/.
 *
 * DEV PREVIEW: while your list is empty, `npm run dev` shows 3 clearly
 * labelled SAMPLE cards so you can try the gallery. They never appear in a
 * production build (`npm run build`).
 */
import { showCertificates, site, type Certificate } from "@/config/site";
import { revealDelay } from "@/lib/utils";
import { Section } from "@/components/ui/Section";
import { CertificateGallery } from "./CertificateGallery";

/* Sample data — development only (see note above). */
const DEV_SAMPLES: Certificate[] = [
  { slug: "sample-1", title: "Sample Certificate", issuer: "Dev preview only", issueDate: "2025-06", image: "", skills: ["Example"], category: "Web Development", featured: true, credentialId: "SAMPLE-0001", verifyUrl: "https://example.com" },
  { slug: "sample-2", title: "Another Sample", issuer: "Dev preview only", issueDate: "2025-02", image: "", skills: ["Example"], category: "Automation", featured: false },
  { slug: "sample-3", title: "Third Sample", issuer: "Dev preview only", issueDate: "2024-11", image: "", skills: ["Example"], category: "AI & ML", featured: false },
];

/** Returns the certificates to show (featured first), or dev samples in dev mode. */
export function getCertificates(): { list: Certificate[]; isSample: boolean } {
  const real = [...site.certificates].sort((a, b) => Number(b.featured) - Number(a.featured) || b.issueDate.localeCompare(a.issueDate));
  if (real.length > 0) return { list: real, isSample: false };
  // Same rule as the nav link (src/config/site.ts → showCertificates).
  if (showCertificates()) return { list: DEV_SAMPLES, isSample: true };
  return { list: [], isSample: false };
}

/** Certificates */
export function Certificates({ index }: { index: string }) {
  const { list, isSample } = getCertificates();
  if (list.length === 0) return null;

  return (
    <Section
      id="certificates"
      index={index}
      label="Certificates"
      labelSuffix={`(${list.length})`}
      title="Proof of *practice*."
      intro={
        isSample ? (
          <p className="text-accent-ink">
            Dev preview: these are SAMPLE cards. Add your certificates in src/config/site.ts — samples never
            appear in production.
          </p>
        ) : (
          <p>Courses and credentials along the way. Drag, scroll or click any certificate to look closer.</p>
        )
      }
    >
      <CertificateGallery certificates={list} />

      {/* ===================== ACHIEVEMENTS STRIP (optional) ===================== */}
      {site.achievements.length > 0 && (
        <div className="mt-20">
          <p className="label-mono text-fg-secondary mb-6">Achievements</p>
          <ul className="border-line border-t">
            {site.achievements.map((a, i) => (
              <li
                key={`${a.year}-${a.title}`}
                data-reveal
                style={revealDelay(i * 60)}
                className="border-line grid gap-2 border-b py-5 sm:grid-cols-[96px_1fr_2fr] sm:gap-8"
              >
                <span className="label-mono text-accent-ink pt-1">{a.year}</span>
                <span className="font-serif text-xl">{a.title}</span>
                <span className="text-fg-secondary">{a.description}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
