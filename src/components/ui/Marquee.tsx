/**
 * MARQUEE — the big, slow, infinite ticker of technologies between sections
 * (after SKILLS). Pauses on hover. Full-bleed (the only element besides the
 * background that ignores the 1320px max width).
 *
 * Words: src/config/site.ts → marquee. Speed/style: "MARQUEE" in globals.css.
 * Pure CSS animation, zero JavaScript.
 */
import { Fragment } from "react";

/**
 * Marquee
 * @param items - words to scroll
 */
export function Marquee({ items }: { items: string[] }) {
  /* One copy of the row; rendered twice so the loop is seamless. */
  const row = (hidden: boolean) => (
    <div className="marquee__track" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <Fragment key={`${item}-${i}`}>
          {/* Alternate between solid italic and outlined upright words */}
          <span
            className={
              i % 2 === 0
                ? "text-fg px-6 font-serif italic"
                : "text-outline px-6 font-serif hover:[-webkit-text-stroke-color:var(--accent)]"
            }
          >
            {item}
          </span>
          <span className="text-accent text-[0.35em]" aria-hidden="true">
            ✦
          </span>
        </Fragment>
      ))}
    </div>
  );

  return (
    <div className="border-line mt-(--section-gap) border-y py-8">
      <div className="marquee text-[clamp(3rem,8vw,7.5rem)] leading-none whitespace-nowrap">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
