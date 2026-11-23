/**
 * PROJECTS — EXPLORER (filters, search, "show all").
 *
 *  • Filter chips: "All", one per language (generated from your repos), and
 *    "Has live demo".
 *  • Search box: matches name, description and topics.
 *  • Shows the first 6 cards, then a "Show all N projects" button.
 *  • The last card is always "See everything on GitHub →".
 *  • Cards animate smoothly when the filter changes (Motion layout animation).
 *
 * The cards themselves: ProjectCard.tsx. Data: src/lib/github.ts.
 * HOW TO CHANGE how many show first: site.ts → github.initialCount.
 */
"use client";

import { useId, useMemo, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { ArrowUpRight, Search } from "lucide-react";
import { site } from "@/config/site";
import type { Project } from "@/lib/github";
import { cn } from "@/lib/utils";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { ProjectCard } from "./ProjectCard";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const LIVE_FILTER = "__live";
const ALL_FILTER = "__all";

/**
 * ProjectsExplorer
 * @param projects - normalized repos from the server
 */
export function ProjectsExplorer({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState(ALL_FILTER);
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const reduce = useReducedMotion();
  const searchId = useId();
  const initialCount = site.github.initialCount;

  /* ===================== FILTER CHIPS (from the data) ===================== */
  const filters = useMemo(() => {
    // Languages sorted by how many repos use them.
    const counts = new Map<string, number>();
    projects.forEach((p) => p.language && counts.set(p.language, (counts.get(p.language) ?? 0) + 1));
    const languages = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([lang]) => lang);
    const list = [{ id: ALL_FILTER, label: "All", count: projects.length }];
    languages.forEach((lang) => list.push({ id: lang, label: lang, count: counts.get(lang) ?? 0 }));
    const liveCount = projects.filter((p) => p.liveUrl).length;
    if (liveCount > 0) list.push({ id: LIVE_FILTER, label: "Has live demo", count: liveCount });
    return list;
  }, [projects]);

  /* ===================== FILTER + SEARCH ===================== */
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter === LIVE_FILTER && !p.liveUrl) return false;
      if (filter !== ALL_FILTER && filter !== LIVE_FILTER && p.language !== filter) return false;
      if (!q) return true;
      return [p.name, p.title, p.description, ...p.topics].join(" ").toLowerCase().includes(q);
    });
  }, [projects, filter, query]);

  const shown = showAll ? visible : visible.slice(0, initialCount);
  const hiddenCount = visible.length - shown.length;

  /* Card enter/exit animation (opacity-only with reduced motion). */
  const cardMotion = {
    layout: !reduce,
    initial: { opacity: 0, y: reduce ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: reduce ? 0 : 12 },
    transition: { duration: 0.6, ease: EASE_OUT },
  };

  return (
    <div>
      {/* ===================== PROJECTS — TOOLBAR (filters + search) ===================== */}
      <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          {filters.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilter(f.id);
                  setShowAll(false);
                }}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm transition-colors duration-(--dur-base)",
                  active
                    ? "bg-btn text-btn-fg border-transparent"
                    : "border-line text-fg-secondary hover:text-fg hover:border-line-strong",
                )}
              >
                {f.label}
                <span className={cn("font-mono text-[11px]", active ? "opacity-70" : "text-fg-secondary")}>{f.count}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <label htmlFor={searchId} className="sr-only">
            Search projects
          </label>
          <Search size={15} aria-hidden="true" className="text-fg-secondary pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2" />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, topic…"
            className="border-line bg-surface/70 focus:border-accent placeholder:text-fg-secondary h-10 w-full rounded-full border pr-4 pl-10 text-sm outline-none transition-colors"
          />
        </div>
      </div>

      {/* Live region: announces how many projects match */}
      <p className="sr-only" aria-live="polite">
        {visible.length} {visible.length === 1 ? "project" : "projects"} shown
      </p>

      {/* ===================== PROJECTS — CARD GRID ===================== */}
      <m.ul layout={!reduce} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((project, i) => (
            <m.li key={project.name} {...cardMotion}>
              <ProjectCard project={project} priority={i < 3 && filter === ALL_FILTER && !query} />
            </m.li>
          ))}

          {/* Final card: "See everything on GitHub →" */}
          <m.li key="__github" {...cardMotion}>
            <a
              href={site.links.github}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="Open"
              className="group border-line-strong hover:border-accent rounded-card flex h-full min-h-[280px] flex-col justify-between border border-dashed p-6 transition-colors duration-(--dur-base)"
            >
              <GithubIcon size={28} className="text-fg-secondary group-hover:text-fg transition-colors" />
              <span>
                <span className="block font-serif text-[1.75rem] leading-tight">
                  See everything <em className="italic">on GitHub</em>
                </span>
                <span className="label-mono text-fg-secondary mt-3 inline-flex items-center gap-2">
                  @{site.links.githubUsername}
                  <ArrowUpRight
                    size={14}
                    aria-hidden="true"
                    className="group-hover:text-accent transition-transform duration-(--dur-base) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </span>
            </a>
          </m.li>
        </AnimatePresence>
      </m.ul>

      {/* Empty state */}
      {visible.length === 0 && (
        <p className="text-fg-secondary mt-8 text-center">
          No projects match “{query}”.{" "}
          <button type="button" className="text-accent-ink underline underline-offset-4" onClick={() => { setQuery(""); setFilter(ALL_FILTER); }}>
            Clear filters
          </button>
        </p>
      )}

      {/* "Show all N projects" */}
      {hiddenCount > 0 && (
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="border-line-strong hover:border-accent hover:text-accent-ink inline-flex h-12 items-center gap-2 rounded-full border px-6 text-sm transition-colors"
          >
            Show all {visible.length} projects
          </button>
        </div>
      )}
    </div>
  );
}
