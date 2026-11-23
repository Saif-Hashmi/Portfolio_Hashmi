/**
 * TOAST — the small pill that pops up at the bottom of the screen
 * (e.g. "Copied ✓"). Trigger it with showToast() from src/lib/toast.ts.
 *
 * Announced to screen readers through an aria-live region.
 * Animation: slides up 12px + fades in (--ease-out), opacity-only with reduced motion.
 */
"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { getToast, subscribeToast } from "@/lib/toast";

/** Toaster — mount once (in the root layout). */
export function Toaster() {
  const toast = useSyncExternalStore(subscribeToast, getToast, () => null);
  const reduce = useReducedMotion();

  return (
    <div
      aria-live="polite"
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[95] flex justify-center"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: reduce ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 8 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="label-mono bg-btn text-btn-fg rounded-full px-5 py-3 shadow-(--shadow-card)"
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
