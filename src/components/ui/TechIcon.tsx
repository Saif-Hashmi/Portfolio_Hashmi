/**
 * TECH ICON — the small technology logos in the SKILLS bento grid.
 *
 * Server component: the SVG paths go straight into the HTML, so the 3,000+
 * logos in simple-icons never reach the visitor's JavaScript bundle.
 *
 * Icon names come from src/config/site.ts → skills[].items[].icon:
 *   "react"         → simple-icons logo
 *   "lucide:cloud"  → lucide icon (for brands simple-icons removed)
 *   (missing)       → first letter of the name in a small box
 * Logos are drawn in the current text color (monochrome = calmer, more editorial).
 */
import * as simpleIcons from "simple-icons";
import { Bot, Cloud, Webhook, type LucideIcon } from "lucide-react";

/* Lucide icons available via "lucide:<name>". Add more here if needed. */
const LUCIDE: Record<string, LucideIcon> = { bot: Bot, cloud: Cloud, webhook: Webhook };

type SimpleIcon = { title: string; path: string };

/** Looks up a simple-icons logo by slug ("nextdotjs" → siNextdotjs). */
function findSimpleIcon(slug: string): SimpleIcon | undefined {
  const key = `si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
  const icon = (simpleIcons as unknown as Record<string, SimpleIcon | undefined>)[key];
  return icon && typeof icon.path === "string" ? icon : undefined;
}

/**
 * TechIcon
 * @param icon - slug from site.ts
 * @param name - tech name (used for the letter fallback)
 * @param size - px (default 20)
 */
export function TechIcon({ icon, name, size = 20 }: { icon?: string; name: string; size?: number }) {
  if (icon?.startsWith("lucide:")) {
    const Lucide = LUCIDE[icon.slice(7)];
    if (Lucide) return <Lucide size={size} strokeWidth={1.6} aria-hidden="true" />;
  }
  const simple = icon ? findSimpleIcon(icon) : undefined;
  if (simple) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
        <path d={simple.path} />
      </svg>
    );
  }
  // Fallback: first letter in a rounded square.
  return (
    <span
      aria-hidden="true"
      className="border-line-strong grid place-items-center rounded-[4px] border font-mono text-[10px]"
      style={{ width: size, height: size }}
    >
      {name.charAt(0)}
    </span>
  );
}
