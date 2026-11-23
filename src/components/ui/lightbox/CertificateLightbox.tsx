/**
 * CERTIFICATE LIGHTBOX — the full-screen view that opens when you click a
 * certificate in the CERTIFICATES gallery.
 *
 *  • The card smoothly expands into the lightbox (Motion shared-layout animation).
 *  • Large image with ZOOM (click, or scroll the wheel) and PAN (drag while zoomed).
 *  • Details panel: title, issuer, date, credential ID, skills, plus
 *    "Verify credential ↗" and "Download PDF" (when available).
 *  • Keyboard: ← / → previous/next, Esc closes, + / - zoom (work wherever focus is).
 *    Focus is trapped inside.
 *  • The page behind is blurred and can't scroll.
 *
 * HOW TO CHANGE: max zoom → MAX_ZOOM; click-zoom level → CLICK_ZOOM.
 */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { animate, AnimatePresence, m, useMotionValue, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Download, X, ZoomIn, ZoomOut } from "lucide-react";
import type { Certificate } from "@/config/site";
import { setScrollLocked } from "@/lib/scroll";
import { CURSOR_REFRESH_EVENT } from "@/lib/utils";
import { Tag } from "@/components/ui/Tag";
import { CertificateArt, formatMonthYear } from "@/components/sections/certificates/shared";

const MAX_ZOOM = 4;
const CLICK_ZOOM = 2.2;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

type LightboxProps = {
  certificates: Certificate[];
  /** Index of the certificate to show. */
  index: number;
  /** Slug of the card that was clicked (for the expand animation). */
  openedSlug: string;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

/** CertificateLightbox */
export function CertificateLightbox({ certificates, index, openedSlug, onIndexChange, onClose }: LightboxProps) {
  const cert = certificates[index];
  const reduce = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [zoom, setZoom] = useState(1);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const dragged = useRef(false);

  /* ===================== LIGHTBOX — ZOOM ===================== */
  /** Sets the zoom level (1 = fit) and re-centers when zooming back out. */
  const setZoomLevel = useCallback(
    (next: number) => {
      const clamped = Math.min(MAX_ZOOM, Math.max(1, next));
      setZoom(clamped);
      if (clamped === 1) {
        animate(x, 0, { duration: 0.4, ease: EASE_OUT });
        animate(y, 0, { duration: 0.4, ease: EASE_OUT });
      }
    },
    [x, y],
  );

  // Reset zoom whenever we move to another certificate.
  useEffect(() => {
    setZoom(1);
    x.set(0);
    y.set(0);
  }, [index, x, y]);

  // Mouse wheel zooms (native listener so we can preventDefault the page scroll).
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoom((z) => {
        const next = Math.min(MAX_ZOOM, Math.max(1, z * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
        if (next === 1) {
          animate(x, 0, { duration: 0.3 });
          animate(y, 0, { duration: 0.3 });
        }
        return next;
      });
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [x, y]);

  /* ===================== LIGHTBOX — OPEN / CLOSE ===================== */
  useEffect(() => {
    setScrollLocked(true);
    closeRef.current?.focus();
    // The overlay now covers the page: make the custom cursor re-check what's
    // under it right away, and again once the expand animation has finished.
    const refresh = () => window.dispatchEvent(new Event(CURSOR_REFRESH_EVENT));
    refresh();
    const afterExpand = window.setTimeout(refresh, 650);
    return () => {
      window.clearTimeout(afterExpand);
      setScrollLocked(false);
    };
  }, []);

  /* ===================== LIGHTBOX — KEYBOARD ===================== */
  const go = (delta: number) => onIndexChange((index + delta + certificates.length) % certificates.length);

  /* Listened to on the WINDOW (not just the dialog), so Esc / arrows keep
     working even after a click on the image moves focus out of the buttons. */
  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  keyHandler.current = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "+" || e.key === "=") {
      setZoomLevel(zoom * 1.25);
    } else if (e.key === "-") {
      setZoomLevel(zoom / 1.25);
    } else if (e.key === "Tab") {
      // Focus trap: cycle within the dialog.
      const items = dialogRef.current?.querySelectorAll<HTMLElement>("button, a[href]");
      if (!items || items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      // Focus escaped the dialog (e.g. after clicking the image) → bring it back.
      if (!dialogRef.current?.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyHandler.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!cert) return null;

  // Pan limits grow with the zoom level.
  const stageW = stageRef.current?.clientWidth ?? 800;
  const stageH = stageRef.current?.clientHeight ?? 560;
  const limitX = (stageW * (zoom - 1)) / 2;
  const limitY = (stageH * (zoom - 1)) / 2;

  return (
    <m.div
      className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      data-lenis-prevent
    >
      {/* Blurred backdrop — click to close */}
      <div className="bg-bg/75 absolute inset-0 backdrop-blur-md" onClick={onClose} aria-hidden="true" />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lightbox-title"
        className="relative grid max-h-full w-full max-w-[1280px] gap-4 lg:grid-cols-[1fr_340px]"
      >
        {/* ===================== LIGHTBOX — IMAGE STAGE ===================== */}
        <m.div
          layoutId={cert.slug === openedSlug && !reduce ? `cert-${openedSlug}` : undefined}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="border-line-strong bg-surface rounded-card relative overflow-hidden border"
        >
          <div
            ref={stageRef}
            className="relative flex aspect-[1.414/1] max-h-[78vh] w-full items-center justify-center overflow-hidden"
            style={{ cursor: zoom > 1 ? "grab" : "zoom-in" }}
            data-cursor={zoom > 1 ? "Drag" : "Zoom"}
          >
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={cert.slug}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <m.div
                  className="absolute inset-0"
                  style={{ x, y }}
                  animate={{ scale: zoom }}
                  transition={{ duration: reduce ? 0 : 0.45, ease: EASE_OUT }}
                  drag={zoom > 1}
                  dragConstraints={{ left: -limitX, right: limitX, top: -limitY, bottom: limitY }}
                  dragElastic={0.05}
                  onDragStart={() => (dragged.current = true)}
                  onClick={() => {
                    // A click (not the end of a drag) toggles zoom.
                    if (dragged.current) {
                      dragged.current = false;
                      return;
                    }
                    setZoomLevel(zoom > 1 ? 1 : CLICK_ZOOM);
                  }}
                >
                  {cert.image ? (
                    <Image
                      src={cert.image}
                      alt={`${cert.title} certificate from ${cert.issuer}`}
                      fill
                      sizes="(min-width: 1024px) 940px, 100vw"
                      className="pointer-events-none object-contain select-none"
                      draggable={false}
                      priority
                    />
                  ) : (
                    <CertificateArt cert={cert} />
                  )}
                </m.div>
              </m.div>
            </AnimatePresence>
          </div>

          {/* Zoom controls */}
          <div className="border-line bg-surface/90 absolute bottom-3 left-3 flex items-center gap-1 rounded-full border p-1 backdrop-blur">
            <button type="button" onClick={() => setZoomLevel(zoom / 1.25)} disabled={zoom <= 1} className="hover:bg-surface-2 grid size-8 place-items-center rounded-full disabled:opacity-40" aria-label="Zoom out">
              <ZoomOut size={15} aria-hidden="true" />
            </button>
            <span className="label-mono w-12 text-center text-[10px]">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoomLevel(zoom * 1.25)} disabled={zoom >= MAX_ZOOM} className="hover:bg-surface-2 grid size-8 place-items-center rounded-full disabled:opacity-40" aria-label="Zoom in">
              <ZoomIn size={15} aria-hidden="true" />
            </button>
          </div>
        </m.div>

        {/* ===================== LIGHTBOX — DETAILS PANEL ===================== */}
        <m.aside
          initial={{ opacity: 0, x: reduce ? 0 : 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: EASE_OUT }}
          className="border-line-strong bg-surface rounded-card flex flex-col gap-5 overflow-y-auto border p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <p className="label-mono text-fg-secondary">
              {index + 1} / {certificates.length}
            </p>
            <button ref={closeRef} type="button" onClick={onClose} className="border-line hover:border-accent grid size-9 place-items-center rounded-full border" aria-label="Close (Esc)">
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div>
            <h3 id="lightbox-title" className="font-serif text-[1.875rem] leading-tight">
              {cert.title}
            </h3>
            <p className="text-accent-ink mt-2 font-serif text-xl italic">{cert.issuer}</p>
          </div>

          <dl className="label-mono grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[11px]">
            <dt className="text-fg-secondary">Issued</dt>
            <dd>{formatMonthYear(cert.issueDate)}</dd>
            {cert.credentialId && (
              <>
                <dt className="text-fg-secondary">Credential ID</dt>
                <dd className="break-all normal-case">{cert.credentialId}</dd>
              </>
            )}
          </dl>

          {cert.skills.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Skills">
              {cert.skills.map((s) => (
                <li key={s}>
                  <Tag>{s}</Tag>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-auto flex flex-col gap-2 pt-2">
            {cert.verifyUrl && (
              <a href={cert.verifyUrl} target="_blank" rel="noopener noreferrer" className="bg-btn text-btn-fg hover:bg-btn-hover inline-flex h-11 items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors">
                Verify credential <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
            {cert.pdf && (
              <a href={cert.pdf} download className="border-line-strong hover:border-accent inline-flex h-11 items-center justify-center gap-2 rounded-full border text-sm transition-colors">
                Download PDF <Download size={15} aria-hidden="true" />
              </a>
            )}
          </div>

          {/* Previous / next */}
          {certificates.length > 1 && (
            <div className="border-line flex items-center justify-between border-t pt-4">
              <button type="button" onClick={() => go(-1)} className="text-fg-secondary hover:text-fg inline-flex items-center gap-1 text-sm" aria-label="Previous certificate (←)">
                <ChevronLeft size={16} aria-hidden="true" /> Prev
              </button>
              <span className="label-mono text-fg-secondary text-[10px]">← → keys</span>
              <button type="button" onClick={() => go(1)} className="text-fg-secondary hover:text-fg inline-flex items-center gap-1 text-sm" aria-label="Next certificate (→)">
                Next <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </m.aside>
      </div>
    </m.div>
  );
}
