/**
 * ABOUT — PORTRAIT (the premium profile-picture treatment).
 *
 *  • Tall 4:5 frame, 14px radius, slightly offset from the grid.
 *  • A thin accent "mat" frame sits 12px behind it, like a print on a wall.
 *  • Default: a subtle DUOTONE in the theme colors (dark: charcoal + amber,
 *    light: deep vermilion + stone) — made with CSS blend layers, so only one
 *    image file is needed.
 *  • Hover (desktop): fades to full color over 600ms, scales to 1.03, the mat
 *    slides toward the photo, the cursor says "Hi 👋", and the photo follows
 *    the mouse a little (max 10px).
 *  • Scroll: wipes in from bottom to top, then drifts slightly (parallax).
 *  • A floating "Based in Lahore, PK" badge overlaps the corner.
 *
 * Photo: /public/images/portrait.jpg + set about.portrait.hasPhoto = true in
 * src/config/site.ts. Until then a tasteful silhouette placeholder is shown.
 * Duotone colors: --duo-shadow / --duo-light in src/styles/globals.css.
 */
"use client";

import { useRef, type PointerEvent } from "react";
import Image from "next/image";
import { site } from "@/config/site";
import { useScrollProgress } from "@/lib/use-scroll-progress";

/* Tiny neutral blur shown while the real photo loads. */
const BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0IDUiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjUiIGZpbGw9IiM1NTUiLz48L3N2Zz4=";

/* Max distance (px) the photo follows the mouse inside the frame. */
const MOUSE_PARALLAX_PX = 10;

/** Placeholder silhouette (until a real portrait is added). */
function Silhouette() {
  return (
    <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="portrait-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9a9a9a" />
          <stop offset="1" stopColor="#3a3a3a" />
        </linearGradient>
        <linearGradient id="portrait-figure" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c2c2c" />
          <stop offset="1" stopColor="#111" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill="url(#portrait-bg)" />
      {/* head */}
      <ellipse cx="200" cy="200" rx="68" ry="82" fill="url(#portrait-figure)" />
      {/* neck + shoulders */}
      <path d="M170 270 h60 v40 c80 10 140 60 150 190 H20 C30 370 90 320 170 310 z" fill="url(#portrait-figure)" />
    </svg>
  );
}

/** Portrait — the framed photo with all effects. */
export function Portrait() {
  const { portrait } = site.about;
  const figureRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ===================== SCROLL PARALLAX (drifts 24px → -24px) ===================== */
  // 0 when the portrait enters at the bottom of the screen, 1 when it leaves at the top.
  useScrollProgress(figureRef, (progress) => {
    const el = figureRef.current;
    if (!el) return;
    el.style.transform = reduceMotion() ? "" : `translate3d(0, ${24 - progress * 48}px, 0)`;
  });

  /* ===================== MOUSE PARALLAX (max 10px) ===================== */
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reduceMotion()) return;
    const el = photoRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1…1
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.setProperty("--px", `${-dx * MOUSE_PARALLAX_PX}px`);
    el.style.setProperty("--py", `${-dy * MOUSE_PARALLAX_PX}px`);
  };
  const onPointerLeave = () => {
    photoRef.current?.style.setProperty("--px", "0px");
    photoRef.current?.style.setProperty("--py", "0px");
  };

  return (
    <div ref={figureRef} className="relative mx-auto w-full max-w-[440px] will-change-transform lg:mr-0 lg:ml-[8%]">
      {/* group = hover target for all the effects below */}
      <div
        className="group relative"
        data-cursor="Hi 👋"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        {/* Accent "mat" frame, 12px behind; slides toward the photo on hover */}
        <div
          aria-hidden="true"
          className="border-accent rounded-card absolute inset-0 translate-x-3 translate-y-3 border transition-transform duration-(--dur-slow) ease-(--ease-out) group-hover:translate-x-1.5 group-hover:translate-y-1.5"
        />

        {/* The photo frame: clip-wipe reveal on scroll, scale 1.03 on hover */}
        <div
          data-reveal="clip"
          className="rounded-card bg-surface-2 relative aspect-[4/5] overflow-hidden transition-transform duration-(--dur-slow) ease-(--ease-out) group-hover:scale-[1.03]"
        >
          {/* Photo layer — follows the mouse via --px/--py */}
          <div
            ref={photoRef}
            className="absolute inset-[-12px] grayscale transition-[filter,transform] duration-[600ms] ease-(--ease-out) group-hover:grayscale-0"
            style={{ transform: "translate3d(var(--px, 0px), var(--py, 0px), 0)" }}
          >
            {portrait.hasPhoto ? (
              <Image
                src={portrait.src}
                alt={portrait.alt}
                fill
                sizes="(min-width: 1024px) 440px, 90vw"
                placeholder="blur"
                blurDataURL={BLUR_DATA_URL}
                className="object-cover"
              />
            ) : (
              <>
                <Silhouette />
                <span className="sr-only">{portrait.alt} (placeholder)</span>
              </>
            )}
          </div>

          {/* DUOTONE layers — fade away on hover to reveal full color */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-(--duo-shadow) mix-blend-screen transition-opacity duration-[600ms] ease-(--ease-out) group-hover:opacity-0"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-(--duo-light) mix-blend-multiply transition-opacity duration-[600ms] ease-(--ease-out) group-hover:opacity-0"
          />
        </div>

        {/* Floating location badge, overlapping the bottom-left corner */}
        <p className="border-line-strong label-mono bg-surface text-fg absolute -bottom-5 -left-4 inline-flex items-center gap-2.5 rounded-full border px-4 py-2.5 shadow-(--shadow-card) sm:-left-8">
          <span className="pulse-dot" aria-hidden="true" />
          Based in {site.location.short}
        </p>
      </div>
    </div>
  );
}
