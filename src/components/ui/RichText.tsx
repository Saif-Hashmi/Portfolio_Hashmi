/**
 * RICH TEXT — turns the tiny formatting used in src/config/site.ts into styled text.
 *
 *   *word*      → italic serif (emphasis)           e.g. "the *agents* behind it"
 *   **phrase**  → accent color + italic (highlight) e.g. "**elegant interfaces**"
 *
 * Used by the HERO headline, ABOUT heading and CONTACT heading.
 * Server component: the text is in the initial HTML (good for SEO).
 */
import type { ReactNode } from "react";

/** Splits on **accent** first, then *italic*. */
const TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;

/**
 * Parses a formatted string into React nodes.
 * @param text - string with optional *italic* / **accent** markers
 * @returns an array of strings and <em> elements
 */
export function parseRichText(text: string): ReactNode[] {
  return text
    .split(TOKEN)
    .filter((part) => part !== "")
    .map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <em key={i} className="text-accent italic">
            {part.slice(2, -2)}
          </em>
        );
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return (
          <em key={i} className="italic">
            {part.slice(1, -1)}
          </em>
        );
      }
      return part;
    });
}

/**
 * <RichText text="..." /> — convenience component around parseRichText.
 */
export function RichText({ text }: { text: string }) {
  return <>{parseRichText(text)}</>;
}
