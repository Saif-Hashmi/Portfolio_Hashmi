/**
 * TOAST STORE — the tiny notification pill at the bottom of the screen
 * (e.g. "Copied ✓" after copying the email in CONTACT or the command palette).
 *
 * Call `showToast("Copied ✓")` from anywhere in client code.
 * The pill itself is drawn by src/components/ui/Toast.tsx.
 *
 * HOW TO CHANGE: how long a toast stays → TOAST_DURATION_MS.
 */

export type ToastMessage = { id: number; text: string };

const TOAST_DURATION_MS = 2200;

let current: ToastMessage | null = null;
let nextId = 1;
let hideTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

/**
 * Shows a toast message (replaces any toast already showing).
 * @param text - the message, e.g. "Copied ✓"
 */
export function showToast(text: string): void {
  current = { id: nextId++, text };
  emit();
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    current = null;
    emit();
  }, TOAST_DURATION_MS);
}

/** For React's useSyncExternalStore: subscribe to changes. */
export function subscribeToast(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** For React's useSyncExternalStore: read the current toast (or null). */
export function getToast(): ToastMessage | null {
  return current;
}
