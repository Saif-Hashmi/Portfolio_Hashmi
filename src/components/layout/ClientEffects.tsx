/**
 * CLIENT EFFECTS — loads the heavy, browser-only extras AFTER the page is
 * interactive, so they never slow down the first paint:
 *   • custom Cursor (desktop only)
 *   • Command Palette (⌘K / Ctrl+K)
 *   • the Live Background (WebGL fog + particles)
 *
 * `ssr: false` = not rendered on the server and split into separate JS files.
 */
"use client";

import dynamic from "next/dynamic";
import type { NavItem } from "./Nav";
import type { ResumeLink } from "@/lib/resume";

const Cursor = dynamic(() => import("@/components/effects/Cursor").then((m) => m.Cursor), {
  ssr: false,
});
const LiveBackground = dynamic(
  () => import("@/components/effects/live-background/LiveBackground").then((m) => m.LiveBackground),
  { ssr: false },
);
const CommandPalette = dynamic(() => import("./CommandPalette").then((m) => m.CommandPalette), {
  ssr: false,
});

/** ClientEffects — mount once in the root layout. */
export function ClientEffects({ items, resume }: { items: NavItem[]; resume: ResumeLink }) {
  return (
    <>
      <LiveBackground />
      <Cursor />
      <CommandPalette items={items} resume={resume} />
    </>
  );
}
