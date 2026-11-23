/**
 * CUSTOM CURSOR — the accent dot + lagging ring that replaces the mouse pointer
 * on desktop (styles in Cursor.module.css).
 *
 * Only active on devices with a precise mouse that can hover AND a screen at
 * least 1024px wide. Hidden on touch devices and small screens.
 *
 * HOW TO USE IT ON AN ELEMENT (any component):
 *   data-cursor="View"     → ring grows into a disc labelled "View"
 *   data-cursor="Live ↗"   → same, with any text you like
 *   data-cursor="invert"   → big disc that inverts colors (for large headlines)
 *   (links & buttons get a small "grow" automatically)
 *
 * HOW TO CHANGE
 *   • Ring lag: RING_EASE (0.1 = lazy, 0.3 = tight, 1 = no lag).
 *   • Turn the custom cursor off: remove <Cursor /> in ClientEffects.tsx.
 *
 * The look is re-checked not only when the mouse moves, but also when the page
 * (or any scroll area) scrolls, after clicks and key presses (Esc), and when a component fires
 * CURSOR_REFRESH_EVENT (e.g. the certificate lightbox closing) — so the cursor
 * never stays "stuck" in a hover state for something that's no longer under it.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { CURSOR_REFRESH_EVENT } from "@/lib/utils";
import styles from "./Cursor.module.css";

/* How quickly the ring catches up with the mouse each frame (0–1). */
const RING_EASE = 0.18;

/* Media query for "real mouse + big screen". */
const FINE_POINTER = "(hover: hover) and (pointer: fine) and (min-width: 1024px)";

/* Elements over which we hide the custom cursor (native text cursor shows). */
const TEXT_FIELDS = "input, textarea, select, [contenteditable='true']";

type CursorState = "default" | "link" | "label" | "invert" | "hidden";

/**
 * Works out what the cursor should look like over a given element.
 * @param el - element under the pointer
 * @returns the state and (for "label") the text to show
 */
function resolveState(el: Element | null): { state: CursorState; label: string } {
  if (!el) return { state: "default", label: "" };
  if (el.closest(TEXT_FIELDS)) return { state: "hidden", label: "" };

  const tagged = el.closest<HTMLElement>("[data-cursor]");
  if (tagged) {
    const value = tagged.dataset.cursor ?? "";
    if (value === "invert") return { state: "invert", label: "" };
    if (value) return { state: "label", label: value };
  }
  if (el.closest("a, button, [role='button'], label, summary")) return { state: "link", label: "" };
  return { state: "default", label: "" };
}

/** Cursor — renders the dot and ring, positioned with transforms. */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  /* ===================== ENABLE ONLY ON DESKTOP ===================== */
  useEffect(() => {
    const media = window.matchMedia(FINE_POINTER);
    const update = () => setEnabled(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  /* ===================== FOLLOW THE MOUSE ===================== */
  useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!root || !dot || !ring || !label) return;

    // Hide the native pointer while ours is active (see globals.css).
    document.documentElement.classList.add("has-custom-cursor");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = reduce ? 1 : RING_EASE;

    const mouse = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let frame = 0;
    let lastState: CursorState = "default";

    /** One animation frame: move the ring a bit closer to the mouse. */
    const tick = () => {
      ringPos.x += (mouse.x - ringPos.x) * ease;
      ringPos.y += (mouse.y - ringPos.y) * ease;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      // Keep looping until the ring has caught up, then rest (saves battery).
      if (Math.abs(mouse.x - ringPos.x) > 0.1 || Math.abs(mouse.y - ringPos.y) > 0.1) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
      }
    };

    /** Sets the cursor's look for the element under the pointer. */
    const applyState = (target: Element | null) => {
      const { state, label: text } = resolveState(target);
      if (state !== lastState || (state === "label" && label.textContent !== text)) {
        root.dataset.state = state;
        if (state === "label") label.textContent = text;
        lastState = state;
      }
    };

    let hasPointer = false; // true once we know where the mouse is
    let recheckFrame = 0;
    /** Re-checks what's under the (unmoved) pointer — at most once per frame. */
    const recheck = () => {
      if (!hasPointer || recheckFrame) return;
      recheckFrame = requestAnimationFrame(() => {
        recheckFrame = 0;
        applyState(document.elementFromPoint(mouse.x, mouse.y));
      });
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      hasPointer = true;
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      dot.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      root.dataset.visible = "true";
      // Update the look based on what's under the pointer.
      applyState(event.target as Element | null);
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onLeave = () => (root.dataset.visible = "false");
    const onDown = () => (root.dataset.pressed = "true");
    const onUp = () => (root.dataset.pressed = "false");

    /** After a click the page often changes (menus, dialogs) — re-check next frame. */
    const onClick = () => recheck();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("click", onClick, { passive: true });
    // Keys like Esc close overlays without moving the mouse.
    window.addEventListener("keyup", recheck, { passive: true });
    // capture: true → also hears scrolling inside elements (e.g. the certificate gallery).
    document.addEventListener("scroll", recheck, { passive: true, capture: true });
    window.addEventListener(CURSOR_REFRESH_EVENT, recheck);
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(recheckFrame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("click", onClick);
      window.removeEventListener("keyup", recheck);
      document.removeEventListener("scroll", recheck, { capture: true });
      window.removeEventListener(CURSOR_REFRESH_EVENT, recheck);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} className={styles.root} data-state="default" data-visible="false" aria-hidden="true">
      {/* Lagging ring (+ label text in the middle) */}
      <div ref={ringRef} className={styles.ring}>
        <div className={styles.ringInner} />
        <span ref={labelRef} className={styles.label} />
      </div>
      {/* Accent dot */}
      <div ref={dotRef} className={styles.dot}>
        <div className={styles.dotInner} />
      </div>
    </div>
  );
}
