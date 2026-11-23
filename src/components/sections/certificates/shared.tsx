/**
 * CERTIFICATES — shared helpers used by the gallery and the lightbox.
 *   • formatMonthYear("2025-03") → "MAR 2025"
 *   • <CertificateArt> — a generated placeholder "certificate" drawing, used
 *     when a certificate has no image yet (and for the dev-only samples).
 */
import type { Certificate } from "@/config/site";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/** "2025-03" → "MAR 2025" (returns the input unchanged if it can't parse it). */
export function formatMonthYear(value: string): string {
  const match = /^(\d{4})-(\d{1,2})/.exec(value);
  if (!match) return value;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${month} ${match[1]}` : value;
}

/** Generated certificate artwork (theme-aware SVG). */
export function CertificateArt({ cert }: { cert: Pick<Certificate, "title" | "issuer" | "issueDate"> }) {
  return (
    <svg viewBox="0 0 707 500" className="block h-full w-full" role="img" aria-label={`${cert.title} — ${cert.issuer}`}>
      <rect width="707" height="500" fill="var(--surface)" />
      <rect x="18" y="18" width="671" height="464" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
      <rect x="28" y="28" width="651" height="444" fill="none" stroke="var(--line-strong)" />
      <text x="353" y="120" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="14" letterSpacing="5" fill="var(--fg-secondary)">
        CERTIFICATE OF COMPLETION
      </text>
      <text x="353" y="230" textAnchor="middle" fontFamily="var(--font-serif)" fontSize="44" fill="var(--fg)">
        {cert.title.length > 30 ? `${cert.title.slice(0, 28)}…` : cert.title}
      </text>
      <line x1="230" y1="275" x2="477" y2="275" stroke="var(--line-strong)" />
      <text x="353" y="320" textAnchor="middle" fontFamily="var(--font-serif)" fontStyle="italic" fontSize="26" fill="var(--accent)">
        {cert.issuer}
      </text>
      <circle cx="590" cy="395" r="38" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
      <circle cx="590" cy="395" r="30" fill="none" stroke="var(--accent)" strokeDasharray="3 4" />
      <text x="120" y="405" fontFamily="var(--font-mono)" fontSize="13" letterSpacing="3" fill="var(--fg-secondary)">
        {formatMonthYear(cert.issueDate)}
      </text>
    </svg>
  );
}
