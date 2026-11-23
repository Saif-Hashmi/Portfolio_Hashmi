/**
 * REVEAL OBSERVER — powers the scroll-in animations on every section.
 *
 * Any element with a `data-reveal` attribute gets the class `is-revealed`
 * the first time it scrolls into view; the CSS in src/styles/globals.css
 * (search "SCROLL REVEALS") does the actual fade / rise / clip-wipe.
 *
 * One observer for the whole page = sections can stay server components.
 * Also watches for elements added later (e.g. "Show all projects").
 */
"use client";

import { useEffect } from "react";

/** RevealObserver — renders nothing. Mount once in the root layout. */
export function RevealObserver() {
  useEffect(() => {
    /* Which element(s) to reveal when an observed element enters the screen.
       Clip-wipe elements start fully clipped, and Chrome's IntersectionObserver
       treats a fully clipped element as invisible — so for those we watch the
       (unclipped) parent instead and reveal the child. */
    const targets = new Map<Element, Element[]>();

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          targets.get(entry.target)?.forEach((el) => el.classList.add("is-revealed"));
          targets.delete(entry.target);
          io.unobserve(entry.target); // once per element
        });
      },
      // Trigger a little before the element is fully on screen.
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );

    /** Starts watching one [data-reveal] element. */
    const watch = (el: Element) => {
      const observed = el.getAttribute("data-reveal") === "clip" && el.parentElement ? el.parentElement : el;
      const list = targets.get(observed);
      if (list) {
        if (!list.includes(el)) list.push(el);
        return;
      }
      targets.set(observed, [el]);
      io.observe(observed);
    };

    /** Observes every not-yet-revealed [data-reveal] element inside `root`. */
    const scan = (root: ParentNode) => {
      root.querySelectorAll("[data-reveal]:not(.is-revealed)").forEach(watch);
    };
    scan(document);

    // New elements (client-rendered lists, route changes) get observed too.
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches("[data-reveal]:not(.is-revealed)")) watch(node);
          scan(node);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
