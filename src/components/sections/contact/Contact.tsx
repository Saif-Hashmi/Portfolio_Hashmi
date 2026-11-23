/**
 * CONTACT SECTION — the closing call to action.
 *
 *  • Huge serif line: "Let's build something remarkable." (accent on one word)
 *  • Left: email (click to copy), location, live local time, socials, reply time
 *  • Right: the working contact form (ContactForm.tsx)
 *
 * Text: src/config/site.ts → contact, links.email, location.
 */
import { MapPin } from "lucide-react";
import { isSet, site } from "@/config/site";
import { revealDelay } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { LocalTime } from "@/components/ui/LocalTime";
import { RichText } from "@/components/ui/RichText";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { ContactForm } from "./ContactForm";
import { CopyEmail } from "./CopyEmail";

/** Contact */
export function Contact({ index }: { index: string }) {
  const emailSet = isSet(site.links.email);

  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-8 pt-(--section-gap)">
      <div className="container-site">
        {/* ===================== CONTACT — BIG HEADLINE ===================== */}
        <SectionLabel index={index} label="Contact" className="mb-8" />
        <h2
          id="contact-title"
          data-reveal
          data-cursor="invert"
          className="max-w-[20ch] text-(length:--text-display) leading-[0.95]"
        >
          <RichText text={site.contact.heading} />
        </h2>

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-8">
          {/* ===================== CONTACT — DETAILS (left) ===================== */}
          <div data-reveal className="flex flex-col gap-10 lg:col-span-5">
            <div>
              <p className="label-mono text-fg-secondary mb-4">Email</p>
              <div className="flex items-center gap-4">
                <Avatar size={40} />
                {emailSet ? (
                  <CopyEmail email={site.links.email} />
                ) : (
                  <span className="font-serif text-2xl">{site.links.email}</span>
                )}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-6">
              <div>
                <dt className="label-mono text-fg-secondary mb-2">Location</dt>
                <dd className="inline-flex items-center gap-2">
                  <MapPin size={15} className="text-accent-ink" aria-hidden="true" />
                  {site.location.city}, {site.location.country}
                </dd>
              </div>
              <div>
                <dt className="label-mono text-fg-secondary mb-2">Local time</dt>
                <dd>
                  <LocalTime />
                </dd>
              </div>
            </dl>

            <div>
              <p className="label-mono text-fg-secondary mb-4">Elsewhere</p>
              <SocialLinks />
            </div>

            <p className="label-mono text-fg-secondary inline-flex items-center gap-2.5">
              <span className="pulse-dot" aria-hidden="true" />
              {site.contact.replyTime}
            </p>
          </div>

          {/* ===================== CONTACT — FORM (right) ===================== */}
          <div data-reveal style={revealDelay(120)} className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
