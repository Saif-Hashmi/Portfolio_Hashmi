/**
 * TRANSITION LINK — a drop-in replacement for Next.js <Link> that plays the
 * page transition (fade + slight shift) when going to ANOTHER page.
 *
 * Normal <Link> behaviour is kept for: new-tab clicks (Ctrl/⌘/Shift/middle
 * click), target="_blank", external URLs, and links to the same page
 * (e.g. "#about" while already on the home page).
 *
 * Used by SELECTED WORK rows, case study pages, the NAV, FOOTER and the 404 page.
 */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { canAnimatePageTransition, navigateWithTransition } from "@/lib/page-transition";

type TransitionLinkProps = ComponentProps<typeof Link>;

/** TransitionLink — same props as next/link. */
export function TransitionLink({ href, onClick, target, ...props }: TransitionLinkProps) {
  const router = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    // Respect anything that already handled the click (e.g. NAV smooth-scroll on the home page).
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (target && target !== "_self") return;
    if (!canAnimatePageTransition()) return;

    const url = new URL(typeof href === "string" ? href : (href.pathname ?? "/"), window.location.href);
    if (url.origin !== window.location.origin) return; // external link
    if (url.pathname === window.location.pathname) return; // same page (hash links)

    event.preventDefault();
    navigateWithTransition(router.push, `${url.pathname}${url.search}${url.hash}`);
  };

  return <Link href={href} target={target} onClick={handleClick} {...props} />;
}
