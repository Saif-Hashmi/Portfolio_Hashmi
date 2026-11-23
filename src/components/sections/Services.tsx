/**
 * SERVICES SECTION — "What I can do for you" (freelance), 4 cards:
 * Frontend Development, Workflow Automation with n8n, Internal Dashboards &
 * Tools, API Integrations. Each has a short line, three points and a
 * "Let's talk →" link to CONTACT.
 *
 * Content: src/config/site.ts → services.
 */
import { ArrowRight } from "lucide-react";
import { site } from "@/config/site";
import { revealDelay } from "@/lib/utils";
import { Section } from "@/components/ui/Section";

/** Services */
export function Services({ index }: { index: string }) {
  return (
    <Section
      id="services"
      index={index}
      label="Services"
      title="What I can *do* for you."
      intro={<p>Available for freelance projects and collaborations — from a single landing page to a full internal tool.</p>}
    >
      <ul className="border-line grid border-t sm:grid-cols-2 lg:grid-cols-4">
        {site.services.map((service, i) => (
          <li
            key={service.title}
            data-reveal
            style={revealDelay(i * 90)}
            className="group border-line hover:bg-surface/60 relative flex flex-col gap-5 border-b p-6 transition-colors duration-(--dur-slow) sm:p-8 sm:even:border-l lg:not-first:border-l"
          >
            {/* Number + accent line that grows on hover */}
            <div className="flex items-center gap-3">
              <span className="label-mono text-accent-ink">{String(i + 1).padStart(2, "0")}</span>
              <span aria-hidden="true" className="bg-accent h-px w-6 origin-left transition-transform duration-(--dur-slow) ease-(--ease-out) group-hover:scale-x-[2.5]" />
            </div>

            <h3 className="text-(length:--text-h3)">{service.title}</h3>
            <p className="text-fg-secondary text-[15px] leading-relaxed">{service.description}</p>

            <ul className="text-fg-secondary flex flex-col gap-1.5 text-sm">
              {service.points.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <span aria-hidden="true" className="bg-fg-muted size-1 rounded-full" />
                  {p}
                </li>
              ))}
            </ul>

            <a
              href="#contact"
              className="text-fg mt-auto inline-flex items-center gap-2 pt-4 text-sm font-medium after:absolute after:inset-0 after:content-['']"
              aria-label={`Let's talk about ${service.title}`}
            >
              Let&apos;s talk
              <ArrowRight
                size={15}
                aria-hidden="true"
                className="text-accent transition-transform duration-(--dur-base) ease-(--ease-out) group-hover:translate-x-1"
              />
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
