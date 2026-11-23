/**
 * FOOTER — the bottom of every page.
 *
 * Shows: nav links (repeated), social icons, "Designed & built by Saif Hashmi"
 * + year, the live Lahore time, a "Back to top ↑" button, the "Built with…"
 * line, and the giant outlined "SAIF HASHMI" wordmark.
 *
 * Text: src/config/site.ts → footer, name, nav. Server component (all text in HTML).
 */
import { site } from "@/config/site";
import { LocalTime } from "@/components/ui/LocalTime";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { BackToTop, Wordmark } from "./FooterClient";
import { TransitionLink } from "./TransitionLink";
import type { NavItem } from "./Nav";

/**
 * Footer
 * @param items - section links (same list as the NAV)
 */
export function Footer({ items }: { items: NavItem[] }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-line relative mt-(--section-gap) border-t">
      <div className="container-site pt-16 pb-8">
        {/* ===================== FOOTER — TOP ROW ===================== */}
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Sign-off line */}
          <div className="lg:col-span-5">
            <p className="font-serif text-(length:--text-h3) leading-tight">
              Thanks for scrolling <em className="italic">all</em> the way down.
            </p>
            <p className="label-mono text-fg-secondary mt-4">
              {site.location.short} · <LocalTime />
            </p>
          </div>

          {/* Repeated nav links */}
          <nav aria-label="Footer" className="lg:col-span-4">
            <p className="label-mono text-fg-secondary mb-4">Index</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
              {items.map((item) => (
                <li key={item.id}>
                  <TransitionLink
                    href={`/#${item.id}`}
                    className="text-fg-secondary hover:text-fg text-sm transition-colors duration-(--dur-base)"
                  >
                    {item.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Socials + back to top */}
          <div className="flex flex-col items-start gap-6 lg:col-span-3 lg:items-end">
            <SocialLinks />
            <BackToTop />
          </div>
        </div>

        {/* ===================== FOOTER — WORDMARK ===================== */}
        <div className="mt-20 mb-8">
          <Wordmark text={site.name.toUpperCase()} />
        </div>

        {/* ===================== FOOTER — BOTTOM LINE ===================== */}
        <div className="border-line label-mono text-fg-secondary flex flex-col gap-2 border-t pt-6 sm:flex-row sm:justify-between">
          <p>
            {site.footer.credit} · © {year}
          </p>
          <p>{site.footer.builtWith}</p>
        </div>
      </div>
    </footer>
  );
}
