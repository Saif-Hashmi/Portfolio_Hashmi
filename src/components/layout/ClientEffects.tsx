/**
 * CLIENT EFFECTS — loads the heavy, browser-only extras AFTER the page is
 * interactive, so they never slow down the first paint:
 *   • custom Cursor (desktop only)
 *   • Command Palette (⌘K / Ctrl+K)
 *   • (Phase 3) the Live Background shader
 *
 * `ssr: false` = not rendered on the server and split into separate JS files.
 */
"use client";

import dynamic from "next/dynamic";
import type { NavItem } from "./Nav";

const Cursor = dynamic(() => import("@/components/effects/Cursor").then((m) => m.Cursor), {
  ssr: false,
});
const CommandPalette = dynamic(() => import("./CommandPalette").then((m) => m.CommandPalette), {
  ssr: false,
});

/** ClientEffects — mount once in the root layout. */
export function ClientEffects({ items }: { items: NavItem[] }) {
  return (
    <>
      <Cursor />
      <CommandPalette items={items} />
    </>
  );
}
