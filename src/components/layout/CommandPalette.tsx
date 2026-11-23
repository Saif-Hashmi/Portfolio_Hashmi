/**
 * COMMAND PALETTE — the ⌘K / Ctrl+K quick-action menu.
 *
 * Open it with ⌘K (Mac) / Ctrl+K (Windows) or the button in the NAV.
 * It lets visitors:
 *   • jump to any section (About, Work, Projects, …)
 *   • toggle the theme
 *   • copy your email
 *   • open your GitHub / LinkedIn
 *   • download your résumé
 *
 * Keyboard: type to filter, ↑/↓ to move, Enter to run, Esc to close.
 * Focus is trapped inside while it's open.
 *
 * HOW TO ADD A COMMAND: add an object to the `commands` list inside
 * CommandPalette() below (label, group, icon, run).
 */
"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUpRight, Copy, CornerDownLeft, Hash, Search, SunMoon } from "lucide-react";
import { isSet, site } from "@/config/site";
import { copyToClipboard, OPEN_PALETTE_EVENT } from "@/lib/utils";
import { scrollToId, setScrollLocked } from "@/lib/scroll";
import { navigateWithTransition } from "@/lib/page-transition";
import { showToast } from "@/lib/toast";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { useThemeToggle } from "./ThemeToggle";
import type { NavItem } from "./Nav";
import type { ResumeLink } from "@/lib/resume";

type Command = {
  id: string;
  label: string;
  group: "Navigate" | "Actions" | "Links";
  /** Extra words that should also match when searching. */
  keywords?: string;
  icon: ComponentType<{ size?: number; "aria-hidden"?: boolean }>;
  run: () => void;
};

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * CommandPalette
 * @param items - the same section list the NAV uses
 * @param resume - where "Download résumé" goes (the PDF, or CONTACT while it's missing)
 */
export function CommandPalette({ items, resume }: { items: NavItem[]; resume: ResumeLink }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const listId = useId();
  const reduce = useReducedMotion();
  const router = useRouter();
  const pathname = usePathname();
  const { toggle: toggleTheme } = useThemeToggle();

  /* ===================== OPEN / CLOSE ===================== */
  const openPalette = useCallback(() => {
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  }, []);

  const closePalette = useCallback(() => {
    setOpen(false);
    // Give focus back to whatever was focused before opening.
    requestAnimationFrame(() => restoreFocusRef.current?.focus?.());
  }, []);

  // ⌘K / Ctrl+K toggles; the NAV button sends OPEN_PALETTE_EVENT.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // ⌘K is not a "typing" key, so it works even while a form field is focused.
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) closePalette();
        else openPalette();
      }
    };
    const onOpenEvent = () => openPalette();
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpenEvent);
    };
  }, [open, openPalette, closePalette]);

  // Lock the page behind and focus the search box while open.
  // Esc closes from ANYWHERE (even if focus left the search box); Tab from
  // outside the dialog brings focus back into it.
  useEffect(() => {
    setScrollLocked(open);
    if (!open) return;
    requestAnimationFrame(() => inputRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closePalette();
      } else if (e.key === "Tab" && !dialogRef.current?.contains(document.activeElement)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closePalette]);

  /* ===================== THE COMMANDS ===================== */
  const commands = useMemo<Command[]>(() => {
    /** Go to a home-page section (navigates home first from other pages). */
    const goTo = (id: string) => {
      if (pathname === "/") scrollToId(id);
      else navigateWithTransition(router.push, id === "top" ? "/" : `/#${id}`);
    };

    const list: Command[] = [
      { id: "top", label: "Go to top", group: "Navigate", keywords: "home hero", icon: Hash, run: () => goTo("top") },
      ...items.map<Command>((item) => ({
        id: `nav-${item.id}`,
        label: `Go to ${item.label}`,
        group: "Navigate",
        icon: Hash,
        run: () => goTo(item.id),
      })),
      {
        id: "theme",
        label: "Toggle theme",
        group: "Actions",
        keywords: "dark light mode",
        icon: SunMoon,
        run: () => toggleTheme(),
      },
      {
        id: "resume",
        label: "Download résumé",
        group: "Actions",
        keywords: "cv resume pdf",
        icon: ArrowDown,
        run: () => {
          // No PDF yet → go to the CONTACT section instead.
          if (!resume.download) {
            goTo("contact");
            return;
          }
          const a = document.createElement("a");
          a.href = resume.href;
          a.download = resume.download;
          a.click();
        },
      },
    ];

    if (isSet(site.links.email)) {
      list.push({
        id: "email",
        label: "Copy email address",
        group: "Actions",
        keywords: `mail contact ${site.links.email}`,
        icon: Copy,
        run: async () => {
          const ok = await copyToClipboard(site.links.email);
          showToast(ok ? "Copied ✓" : site.links.email);
        },
      });
    }
    list.push({
      id: "github",
      label: "Open GitHub",
      group: "Links",
      keywords: "code repos",
      icon: GithubIcon,
      run: () => window.open(site.links.github, "_blank", "noopener,noreferrer"),
    });
    if (isSet(site.links.linkedin)) {
      list.push({
        id: "linkedin",
        label: "Open LinkedIn",
        group: "Links",
        icon: LinkedinIcon,
        run: () => window.open(site.links.linkedin, "_blank", "noopener,noreferrer"),
      });
    }
    return list;
  }, [items, resume, pathname, router, toggleTheme]);

  /* ===================== FILTERING ===================== */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    // Every typed word must appear in the label or keywords.
    const words = q.split(/\s+/);
    return commands.filter((c) => {
      const haystack = `${c.label} ${c.keywords ?? ""} ${c.group}`.toLowerCase();
      return words.every((w) => haystack.includes(w));
    });
  }, [commands, query]);

  // Keep the highlighted row in range when the list shrinks.
  useEffect(() => setActiveIndex(0), [query]);

  // Scroll the highlighted row into view.
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  /** Runs a command, closing the palette first (so focus/scroll are released). */
  const runCommand = (command: Command) => {
    setOpen(false);
    setScrollLocked(false);
    // Theme toggle needs the palette gone before the View Transition snapshot.
    requestAnimationFrame(() => requestAnimationFrame(() => command.run()));
  };

  /* ===================== KEYBOARD INSIDE THE PALETTE ===================== */
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    // (Esc is handled on the window — see the effect below — so it works wherever focus is.)
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === "Enter") {
      const command = filtered[activeIndex];
      if (command) {
        e.preventDefault();
        runCommand(command);
      }
    } else if (e.key === "Tab") {
      // Focus trap: keep Tab inside the dialog.
      const focusables = dialogRef.current?.querySelectorAll<HTMLElement>("input, button");
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  };

  // Group the filtered commands for display, keeping one running index.
  let runningIndex = -1;
  const groups = (["Navigate", "Actions", "Links"] as const)
    .map((group) => ({ group, commands: filtered.filter((c) => c.group === group) }))
    .filter((g) => g.commands.length > 0);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[14vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Backdrop — click to close */}
          <div
            className="absolute inset-0 bg-bg/60 backdrop-blur-sm"
            onClick={closePalette}
            aria-hidden="true"
          />

          {/* ===================== PALETTE PANEL ===================== */}
          <m.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onKeyDown={onKeyDown}
            className="border-line-strong bg-surface rounded-card relative w-full max-w-[560px] overflow-hidden border shadow-(--shadow-card)"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
          >
            {/* Search input */}
            <div className="border-line flex items-center gap-3 border-b px-4">
              <Search size={16} className="text-fg-secondary shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search…"
                className="placeholder:text-fg-secondary h-14 w-full bg-transparent text-[15px] outline-none"
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={filtered[activeIndex] ? `${listId}-${filtered[activeIndex].id}` : undefined}
                aria-autocomplete="list"
                aria-label="Search commands"
              />
              <kbd className="label-mono text-fg-secondary border-line rounded border px-1.5 py-0.5 text-[10px]">
                Esc
              </kbd>
            </div>

            {/* Results list */}
            <ul ref={listRef} id={listId} role="listbox" aria-label="Commands" className="max-h-[50vh] overflow-y-auto p-2" data-lenis-prevent>
              {groups.length === 0 && (
                <li className="text-fg-secondary px-3 py-8 text-center text-sm">No results for “{query}”.</li>
              )}
              {groups.map(({ group, commands: groupCommands }) => (
                <li key={group} role="presentation">
                  <p className="label-mono text-fg-secondary px-3 pt-3 pb-1.5 text-[10px]">{group}</p>
                  <ul role="presentation">
                    {groupCommands.map((command) => {
                      runningIndex += 1;
                      const index = runningIndex;
                      const isActive = index === activeIndex;
                      const Icon = command.icon;
                      return (
                        <li
                          key={command.id}
                          id={`${listId}-${command.id}`}
                          role="option"
                          aria-selected={isActive}
                          data-index={index}
                          onMouseMove={() => setActiveIndex(index)}
                          onClick={() => runCommand(command)}
                          className={`flex cursor-pointer items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition-colors duration-150 ${
                            isActive ? "bg-surface-2 text-fg" : "text-fg-secondary"
                          }`}
                        >
                          <span className={isActive ? "text-accent" : ""}>
                            <Icon size={15} aria-hidden={true} />
                          </span>
                          <span className="flex-1">{command.label}</span>
                          {command.group === "Links" && <ArrowUpRight size={14} aria-hidden="true" />}
                          {isActive && <CornerDownLeft size={14} className="text-fg-secondary" aria-hidden="true" />}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>

            {/* Footer hints */}
            <div className="border-line label-mono text-fg-secondary flex items-center justify-between border-t px-4 py-2.5 text-[10px]">
              <span>↑ ↓ to navigate · Enter to run</span>
              <span>{site.initials} · Command</span>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
