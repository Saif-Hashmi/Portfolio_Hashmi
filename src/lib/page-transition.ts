/**
 * PAGE TRANSITIONS — the soft fade + slight vertical shift between pages
 * (home ↔ case study ↔ 404), using the browser's View Transitions API.
 *
 * How it works:
 *  1. A TransitionLink (or the command palette) calls navigateWithTransition().
 *  2. The browser screenshots the current page, we navigate, and wait until
 *     the new page has rendered (PageTransitions.tsx reports that).
 *  3. CSS in globals.css (search "PAGE TRANSITIONS") fades the old page out
 *     and the new one in. The NAV and the live background stay still.
 *
 * Falls back to a normal navigation when the browser doesn't support View
 * Transitions or the visitor prefers reduced motion.
 * HOW TO CHANGE the animation: edit the page-out / page-in keyframes in globals.css.
 */

/* Resolves the pending transition once the new page is on screen. */
let finishPending: (() => void) | null = null;

/** Called by PageTransitions.tsx after every route change has rendered. */
export function notifyRouteRendered(): void {
  finishPending?.();
  finishPending = null;
}

/** True when a page transition can (and should) be animated. */
export function canAnimatePageTransition(): boolean {
  return (
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Navigates to `href` with the fade/shift page transition.
 * @param push - the router's push function (from useRouter())
 * @param href - destination, e.g. "/work/ticket-status-wall" or "/#work"
 */
export function navigateWithTransition(push: (href: string) => void, href: string): void {
  if (!canAnimatePageTransition()) {
    push(href);
    return;
  }
  const root = document.documentElement;
  // "page-vt" scopes the CSS so it never clashes with the theme-toggle reveal.
  root.classList.add("page-vt");

  const transition = document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        finishPending = resolve;
        push(href);
        // Safety net: never leave the page frozen if something goes wrong.
        window.setTimeout(resolve, 2500);
      }),
  );
  transition.finished.finally(() => root.classList.remove("page-vt"));
}
