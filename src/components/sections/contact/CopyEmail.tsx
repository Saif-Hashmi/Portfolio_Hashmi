/**
 * CONTACT — "click to copy" email button. Shows the toast "Copied ✓".
 * Hidden automatically while links.email in site.ts is still a TODO_ placeholder.
 */
"use client";

import { Copy } from "lucide-react";
import { copyToClipboard } from "@/lib/utils";
import { showToast } from "@/lib/toast";

/** CopyEmail — big email address that copies itself on click. */
export function CopyEmail({ email }: { email: string }) {
  const onClick = async () => {
    const ok = await copyToClipboard(email);
    showToast(ok ? "Copied ✓" : email);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      data-cursor="Copy"
      className="group hover:text-accent-ink inline-flex items-center gap-3 text-left font-serif text-[clamp(1.5rem,2.4vw,2.25rem)] break-all transition-colors"
      aria-label={`Copy email address ${email}`}
    >
      {email}
      <Copy size={18} aria-hidden="true" className="text-fg-secondary shrink-0 opacity-60 transition-opacity group-hover:opacity-100" />
    </button>
  );
}
