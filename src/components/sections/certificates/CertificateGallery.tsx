/**
 * CERTIFICATES — GALLERY (horizontal, drag-to-scroll).
 *
 *  • Each certificate is a card in a thin frame, like a framed print on a wall.
 *  • Desktop: drag with the mouse, or Shift + mouse wheel / trackpad swipe.
 *    Cards snap into place. Touch: swipe.
 *  • Hover: card lifts 6px with a soft accent shadow, image zooms slightly,
 *    other cards dim to 60%, cursor shows "View".
 *  • Click: opens the lightbox (src/components/ui/lightbox/CertificateLightbox.tsx),
 *    expanding smoothly from the card.
 *  • Filter chips by category appear automatically when there are > 6.
 */
"use client";

import { useMemo, useRef, useState, type PointerEvent } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, LayoutGroup, m, useReducedMotion } from "motion/react";
import type { Certificate } from "@/config/site";
import { cn, CURSOR_REFRESH_EVENT } from "@/lib/utils";
import { CertificateArt, formatMonthYear } from "./shared";

/* The lightbox is only downloaded when needed (keeps the first page load small).
   It starts preloading as soon as the pointer/focus enters the gallery. */
const importLightbox = () => import("@/components/ui/lightbox/CertificateLightbox");
const CertificateLightbox = dynamic(() => importLightbox().then((mod) => mod.CertificateLightbox), {
  ssr: false,
});

/* Pixels the mouse must move before a press counts as a drag (not a click). */
const DRAG_THRESHOLD = 6;

/** CertificateGallery */
export function CertificateGallery({ certificates }: { certificates: Certificate[] }) {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLUListElement>(null);
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  const [category, setCategory] = useState<string>("All");
  const [open, setOpen] = useState<{ index: number; slug: string } | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  /* ===================== CATEGORY FILTER (only if > 6) ===================== */
  const categories = useMemo(() => {
    const set = new Set(certificates.map((c) => c.category));
    return ["All", ...set];
  }, [certificates]);
  const showFilters = certificates.length > 6 && categories.length > 2;
  const visible = category === "All" ? certificates : certificates.filter((c) => c.category === category);

  /* ===================== DRAG TO SCROLL (mouse) ===================== */
  const onPointerDown = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !trackRef.current) return;
    drag.current = { active: true, startX: e.clientX, startScroll: trackRef.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    if (!drag.current.active || !track) return;
    const dx = e.clientX - drag.current.startX;
    if (!drag.current.moved && Math.abs(dx) > DRAG_THRESHOLD) {
      drag.current.moved = true;
      track.classList.add("is-dragging"); // disables snap + smooth while dragging
      track.setPointerCapture(e.pointerId);
    }
    if (drag.current.moved) track.scrollLeft = drag.current.startScroll - dx;
  };
  const endDrag = (e: PointerEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    drag.current.active = false;
    if (track?.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
    track?.classList.remove("is-dragging");
  };

  /** Opens the lightbox — unless the press was actually a drag. */
  const openCertificate = (cert: Certificate, button: HTMLButtonElement) => {
    if (drag.current.moved) {
      drag.current.moved = false;
      return;
    }
    triggerRef.current = button;
    setOpen({ index: visible.findIndex((c) => c.slug === cert.slug), slug: cert.slug });
  };

  /** Tells the custom cursor to re-check what's under it (resets "View"/"Zoom" states). */
  const refreshCursor = () => window.dispatchEvent(new Event(CURSOR_REFRESH_EVENT));

  const closeLightbox = () => {
    setOpen(null);
    refreshCursor();
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  return (
    <LayoutGroup>
      {/* ===================== CERTIFICATES — FILTER CHIPS ===================== */}
      {showFilters && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter certificates">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={cn(
                "h-9 rounded-full border px-4 text-sm transition-colors",
                category === c ? "bg-btn text-btn-fg border-transparent" : "border-line text-fg-secondary hover:text-fg",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {/* ===================== CERTIFICATES — GALLERY TRACK =====================
          The track bleeds into the side gutters (-mx) so cards can scroll past
          the margin, while px + scroll-px (scroll-padding) make the first card
          line up with the page's left content edge — even with snap points. */}
      <ul
        ref={trackRef}
        className="cert-track -mx-(--gutter) flex snap-x snap-mandatory scroll-px-(--gutter) gap-6 overflow-x-auto px-(--gutter) pt-4 pb-10 select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={() => void importLightbox()}
        onFocus={() => void importLightbox()}
        data-lenis-prevent-wheel
        aria-label="Certificates — drag or scroll sideways"
      >
        {visible.map((cert) => (
          <li key={cert.slug} className="cert-card w-[min(78vw,400px)] shrink-0 snap-start">
            <button
              type="button"
              onClick={(e) => openCertificate(cert, e.currentTarget)}
              data-cursor="View"
              className="group block w-full text-left"
              aria-label={`${cert.title} — ${cert.issuer}. Open details`}
            >
              {/* The framed "print": outer mat + image */}
              <m.div
                layoutId={reduce ? undefined : `cert-${cert.slug}`}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="cert-frame border-line-strong bg-surface rounded-card overflow-hidden border p-3"
              >
                <div className="border-line relative aspect-[1.414/1] overflow-hidden rounded-[6px] border">
                  <div className="absolute inset-0 transition-transform duration-(--dur-slower) ease-(--ease-out) group-hover:scale-[1.04]">
                    {cert.image ? (
                      <Image
                        src={cert.image}
                        alt=""
                        fill
                        sizes="400px"
                        placeholder="empty"
                        className="pointer-events-none object-cover"
                        draggable={false}
                      />
                    ) : (
                      <CertificateArt cert={cert} />
                    )}
                  </div>
                </div>
              </m.div>

              {/* Caption under the frame */}
              <div className="mt-4 flex items-start justify-between gap-4 px-1">
                <div>
                  <p className="font-serif text-xl leading-tight">{cert.title}</p>
                  <p className="text-fg-secondary mt-1 text-sm">{cert.issuer}</p>
                </div>
                <p className="label-mono text-fg-secondary shrink-0 pt-1 text-[11px]">{formatMonthYear(cert.issueDate)}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>

      {/* ===================== CERTIFICATES — LIGHTBOX ===================== */}
      {/* onExitComplete: the overlay is fully gone → re-check the cursor again */}
      <AnimatePresence onExitComplete={refreshCursor}>
        {open && (
          <CertificateLightbox
            certificates={visible}
            index={open.index}
            openedSlug={open.slug}
            onIndexChange={(index) => setOpen((o) => (o ? { ...o, index } : o))}
            onClose={closeLightbox}
          />
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
