/**
 * TAG — small mono pill for stack / topic / skill labels.
 * Used in SELECTED WORK, PROJECTS, EXPERIENCE and CERTIFICATES.
 */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Tag — e.g. <Tag>Node.js</Tag> */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "border-line text-fg-secondary inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[11px] leading-none tracking-[0.04em]",
        className,
      )}
    >
      {children}
    </span>
  );
}
