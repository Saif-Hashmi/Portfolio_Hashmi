/**
 * PAGE TRANSITIONS — tells the running page transition (src/lib/page-transition.ts)
 * that the new page has rendered, so the fade-in can start.
 * Renders nothing. Mounted once in the root layout.
 */
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { notifyRouteRendered } from "@/lib/page-transition";

/** PageTransitions */
export function PageTransitions() {
  const pathname = usePathname();

  useEffect(() => {
    // Runs after the new page's HTML is in the document.
    notifyRouteRendered();
  }, [pathname]);

  return null;
}
