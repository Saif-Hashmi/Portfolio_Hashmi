/**
 * NAV — the fixed navigation bar at the top of every page.
 *
 * Left:   "SH" monogram + name (click → back to top)
 * Center: section links (About, Work, Projects, Experience, Certificates, Contact)
 * Right:  ⌘K command-palette button, THEME TOGGLE, "Resume ↓" button
 * Mobile (< 1024px): a "Menu" button opens a full-screen animated menu.
 *
 * Behaviour:
 *  • Hides when you scroll DOWN, comes back when you scroll UP.
 *  • Gets a blurred glass background once you scroll past the HERO.
 *  • The link of the section you're currently viewing gets an animated underline.
 *
 * Link labels: src/config/site.ts → nav. Styles: Tailwind classes below.
 */
"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { ArrowDown, Command } from "lucide-react";
import { site } from "@/config/site";
import { cn, OPEN_PALETTE_EVENT } from "@/lib/utils";
import { scrollToId, setScrollLocked } from "@/lib/scroll";
import type { ResumeLink } from "@/lib/resume";
import { Magnetic } from "@/components/ui/MagneticButton";
import { Monogram } from "@/components/ui/Monogram";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { ThemeToggle } from "./ThemeToggle";
import { TransitionLink } from "./TransitionLink";

export type NavItem = { id: string; label: string };

/* Global easing as a Motion array (same as --ease-out in globals.css). */
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/* ===================== HOOK: hide on scroll down / glass after hero ===================== */
/**
 * Tracks scrolling to decide if the nav is hidden and if it has the glass look.
 * @param paused - when true (menu open) the nav always stays visible
 * @returns { hidden, glass }
 */
function useNavScrollState(paused: boolean) {
  const [hidden, setHidden] = useState(false);
  const [glass, setGlass] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      // Glass starts once the HERO (if this page has one) has scrolled away.
      const hero = document.getElementById("top");
      const threshold = hero ? hero.offsetHeight - 120 : 24;
      setGlass(y > threshold);
      // Hide when moving down past 200px; show on any upward scroll.
      const delta = y - lastY.current;
      if (Math.abs(delta) > 6) {
        setHidden(delta > 0 && y > 200);
        lastY.current = y;
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return { hidden: hidden && !paused, glass };
}

/* ===================== HOOK: which section is on screen ===================== */
/**
 * Watches the home-page sections and returns the id of the one in view —
 * or null when the section in view has no NAV link (HERO, SKILLS, SERVICES),
 * so the highlight never stays stuck on the previous link.
 * @param ids - section ids that have a NAV link
 * @param enabled - only true on the home page
 */
function useActiveSection(ids: string[], enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      setActive(null);
      return;
    }
    // Watch EVERY section on the page (not just the linked ones), so we
    // notice when the middle of the screen moves onto an unlinked section.
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    if (sections.length === 0) return;
    const linked = new Set(ids);

    // A section counts as "active" when it crosses the middle band of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(linked.has(entry.target.id) ? entry.target.id : null);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));

    // Back at the very top → nothing active.
    const onScroll = () => {
      if (window.scrollY < 200) setActive(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [ids, enabled]);

  return active;
}

/**
 * Nav
 * @param items - section links to show (CERTIFICATES is removed by the layout
 *                when there are no certificates)
 * @param resume - where the "Resume" buttons go (the PDF, or CONTACT while it's missing)
 */
export function Nav({ items, resume }: { items: NavItem[]; resume: ResumeLink }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const reduce = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const { hidden, glass } = useNavScrollState(menuOpen);
  const ids = useRef(items.map((i) => i.id)).current;
  const active = useActiveSection(ids, isHome);

  // Show "⌘K" on Mac, "Ctrl K" elsewhere.
  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.userAgent));
  }, []);

  /* ===================== MOBILE MENU — open / close ===================== */
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    setScrollLocked(menuOpen);
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMenu();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, closeMenu]);

  // Close the menu if the screen grows to desktop size.
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const onChange = () => media.matches && setMenuOpen(false);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  /**
   * Section link click: on the home page, smooth-scroll instead of jumping.
   * On other pages the normal link to "/#id" takes you home first.
   */
  const onSectionClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    setMenuOpen(false);
    if (!isHome) return;
    event.preventDefault();
    // Wait a frame so the scroll lock from the menu is released first.
    requestAnimationFrame(() => {
      scrollToId(id);
      history.replaceState(null, "", id === "top" ? "/" : `#${id}`);
    });
  };

  /**
   * Props for the "Resume" buttons: download the PDF, or — while there's no
   * PDF yet — behave like the "Contact" link (smooth-scroll to CONTACT).
   */
  const resumeLinkProps = resume.download
    ? { href: resume.href, download: resume.download }
    : { href: resume.href, onClick: (e: MouseEvent<HTMLAnchorElement>) => onSectionClick(e, "contact") };

  return (
    <>
      {/* ===================== NAV BAR ===================== */}
      <m.header
        data-site-nav
        initial={false}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: reduce ? 0 : 0.6, ease: EASE_OUT }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-(--dur-base)",
          glass || menuOpen
            ? "border-line bg-(--glass) backdrop-blur-[14px]"
            : "border-transparent bg-transparent",
        )}
      >
        <div className="container-site flex h-(--nav-height) items-center justify-between gap-6">
          {/* Logo: monogram + name → back to top */}
          <TransitionLink
            href="/"
            onClick={(e) => onSectionClick(e, "top")}
            className="group flex items-center gap-3"
            aria-label={`${site.name} — back to top`}
          >
            <Monogram size={30} className="text-fg transition-colors duration-(--dur-base) group-hover:text-accent" />
            {/* Name: hidden on phones and on small laptops (1024–1279px) where the links need the room */}
            <span className="label-mono text-fg-secondary group-hover:text-fg hidden whitespace-nowrap transition-colors sm:inline lg:hidden xl:inline">
              {site.name}
            </span>
          </TransitionLink>

          {/* Section links (desktop) */}
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {items.map((item) => (
                <li key={item.id}>
                  <TransitionLink
                    href={`/#${item.id}`}
                    onClick={(e) => onSectionClick(e, item.id)}
                    aria-current={active === item.id ? "location" : undefined}
                    className={cn(
                      "relative block px-3 py-2 text-sm transition-colors duration-(--dur-base)",
                      active === item.id ? "text-fg" : "text-fg-secondary hover:text-fg",
                    )}
                  >
                    {item.label}
                    {/* Animated underline under the active section's link */}
                    {active === item.id && (
                      <m.span
                        layoutId="nav-underline"
                        className="bg-accent absolute inset-x-3 -bottom-0.5 h-px"
                        transition={{ duration: reduce ? 0 : 0.5, ease: EASE_OUT }}
                      />
                    )}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right side: palette, theme, résumé, menu */}
          <div className="flex items-center gap-2">
            {/* Command palette button (desktop) */}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
              className="border-line text-fg-secondary hover:text-fg hover:border-line-strong label-mono hidden h-10 items-center gap-2 rounded-full border px-3.5 transition-colors lg:inline-flex"
              aria-keyshortcuts="Control+K Meta+K"
            >
              {/* Visible "Ctrl K" is part of the accessible name (WCAG 2.5.3 Label in Name) */}
              {isMac ? <Command size={13} aria-label="Command" /> : <span>Ctrl</span>}
              <span>K</span>
              <span className="sr-only">— open command palette</span>
            </button>

            <ThemeToggle />

            {/* Résumé download */}
            <Magnetic className="hidden sm:inline-block">
              <a
                {...resumeLinkProps}
                className="bg-btn text-btn-fg hover:bg-btn-hover inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-(--dur-base)"
              >
                Resume
                <ArrowDown size={14} aria-hidden="true" />
              </a>
            </Magnetic>

            {/* Mobile menu button (< 1024px) */}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
              className="border-line label-mono text-fg inline-flex h-10 items-center gap-2 rounded-full border px-4 lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {/* Two lines that become an × */}
              <span aria-hidden="true" className="relative block h-2.5 w-4">
                <span
                  className={cn(
                    "bg-fg absolute left-0 h-px w-full transition-transform duration-(--dur-base) ease-(--ease-out)",
                    menuOpen ? "top-1/2 rotate-45" : "top-0",
                  )}
                />
                <span
                  className={cn(
                    "bg-fg absolute left-0 h-px w-full transition-transform duration-(--dur-base) ease-(--ease-out)",
                    menuOpen ? "top-1/2 -rotate-45" : "top-full",
                  )}
                />
              </span>
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </m.header>

      {/* ===================== MOBILE MENU (full screen) ===================== */}
      <AnimatePresence>
        {menuOpen && (
          <m.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="bg-bg fixed inset-0 z-40 flex flex-col overflow-y-auto pt-[calc(var(--nav-height)+32px)] pb-10 lg:hidden"
            // Curtain: the panel wipes down from the top.
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: reduce ? 0.15 : 0.7, ease: EASE_OUT }}
          >
            <nav aria-label="Mobile" className="container-site flex-1">
              <ul className="border-line border-t">
                {items.map((item, i) => (
                  <li key={item.id} className="border-line overflow-hidden border-b">
                    {/* Each link slides up from a mask, staggered */}
                    <m.div
                      initial={reduce ? { opacity: 0 } : { y: "110%" }}
                      animate={reduce ? { opacity: 1 } : { y: "0%" }}
                      transition={{ duration: 0.7, ease: EASE_OUT, delay: reduce ? 0 : 0.15 + i * 0.06 }}
                    >
                      <TransitionLink
                        href={`/#${item.id}`}
                        onClick={(e) => onSectionClick(e, item.id)}
                        autoFocus={i === 0}
                        className="flex items-baseline justify-between gap-4 py-4"
                      >
                        <span className="font-serif text-[clamp(2.25rem,9vw,4rem)] leading-none">
                          {item.label}
                        </span>
                        <span className="label-mono text-fg-secondary">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </TransitionLink>
                    </m.div>
                  </li>
                ))}
              </ul>
            </nav>
            <m.div
              className="container-site mt-10 flex flex-wrap items-center justify-between gap-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: reduce ? 0 : 0.5 }}
            >
              <SocialLinks />
              <a
                {...resumeLinkProps}
                className="bg-btn text-btn-fg inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium"
              >
                Download résumé <ArrowDown size={14} aria-hidden="true" />
              </a>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
