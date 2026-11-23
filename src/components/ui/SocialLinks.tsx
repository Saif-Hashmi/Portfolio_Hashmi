/**
 * SOCIAL LINKS — the row of round GitHub / LinkedIn / Email icons.
 * Used in the HERO, CONTACT and FOOTER.
 *
 * Links come from src/config/site.ts → links. Any link still set to a
 * "TODO_" placeholder is hidden automatically.
 */
import { Mail } from "lucide-react";
import { isSet, site } from "@/config/site";
import { cn } from "@/lib/utils";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";
import { Magnetic } from "./MagneticButton";

/**
 * Builds the list of social links that are actually filled in.
 * @returns array of { label, href, icon, external }
 */
export function getSocialLinks() {
  const { github, linkedin, email } = site.links;
  return [
    { label: "GitHub", href: github, icon: GithubIcon, external: true, show: isSet(github) },
    { label: "LinkedIn", href: linkedin, icon: LinkedinIcon, external: true, show: isSet(linkedin) },
    { label: "Email", href: `mailto:${email}`, icon: Mail, external: false, show: isSet(email) },
  ].filter((link) => link.show);
}

/**
 * SocialLinks — round magnetic icon buttons.
 * @param className - extra classes for the wrapper
 */
export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {getSocialLinks().map(({ label, href, icon: Icon, external }) => (
        <li key={label}>
          <Magnetic strength={6}>
            <a
              href={href}
              aria-label={label}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="border-line text-fg-secondary hover:border-accent hover:text-accent-ink grid size-10 place-items-center rounded-full border transition-colors duration-(--dur-base) ease-(--ease-out)"
            >
              <Icon size={16} aria-hidden="true" />
            </a>
          </Magnetic>
        </li>
      ))}
    </ul>
  );
}
