/**
 * BUTTON STYLES — shared looks for buttons and button-like links.
 *
 *   primary → solid (amber in dark theme, ink-black in light theme)
 *   ghost   → transparent with a hairline border
 *
 * Use `buttonClass("primary")` on any <a>/<button>, or the <ButtonLink> helper.
 * HOW TO CHANGE: colors → --btn-* tokens in globals.css; shape → the classes below.
 */
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "ghost";

const BASE =
  "group inline-flex items-center justify-center gap-2 rounded-full h-12 px-6 text-sm font-medium transition-colors duration-(--dur-base) ease-(--ease-out) disabled:opacity-60 disabled:pointer-events-none";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-btn text-btn-fg hover:bg-btn-hover",
  ghost: "border border-line-strong text-fg hover:border-accent hover:text-accent-ink",
};

/**
 * Returns the class string for a button variant.
 * @param variant - "primary" | "ghost"
 * @param extra - extra classes
 */
export function buttonClass(variant: ButtonVariant = "primary", extra?: string): string {
  return cn(BASE, VARIANTS[variant], extra);
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant; children: ReactNode };

/** ButtonLink — a Next.js <Link> styled as a button. */
export function ButtonLink({ variant = "primary", className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      {children}
    </Link>
  );
}
