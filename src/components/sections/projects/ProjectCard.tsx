/**
 * PROJECTS — PROJECT CARD (one GitHub repo).
 *
 * Shows: cover (generated, or your own /public/projects/<repo>.png), language dot, pretty name, description, topics,
 * stars, forks and "Updated 3 days ago".
 *
 * Clicking anywhere on the card opens the GitHub repo in a new tab (the
 * "Code" link stretches over the whole card). The "Live site ↗" button sits
 * above that link and opens the website instead — it never triggers the card.
 *
 * Hover (desktop): subtle 3D tilt (max 4°), image zooms to 1.04, the arrow
 * slides diagonally, border glows with the accent.
 * HOW TO CHANGE: tilt amount → MAX_TILT_DEG; how a repo gets a live link →
 * src/lib/github.ts → detectLiveUrl.
 */
"use client";

import { useRef, type PointerEvent } from "react";
import Image from "next/image";
import { ArrowUpRight, CodeXml, GitFork, Star } from "lucide-react";
import type { Project } from "@/lib/github";
import { ProjectCover } from "./ProjectCover";

/* Maximum tilt angle in degrees (spec: 4°). */
const MAX_TILT_DEG = 4;

/** ProjectCard */
export function ProjectCard({ project, priority = false }: { project: Project; priority?: boolean }) {
  const cardRef = useRef<HTMLElement>(null);

  /* ===================== PROJECT CARD — 3D TILT ===================== */
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const card = cardRef.current;
    if (!card || e.pointerType !== "mouse" || window.innerWidth < 1024) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5…0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${-y * MAX_TILT_DEG * 2}deg) rotateY(${x * MAX_TILT_DEG * 2}deg)`;
  };
  const onPointerLeave = () => {
    if (cardRef.current) cardRef.current.style.transform = "";
  };

  return (
    <article
      ref={cardRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      data-cursor="View"
      className="project-card group border-line bg-surface/80 rounded-card relative flex h-full flex-col overflow-hidden border backdrop-blur-sm"
    >
      {/* ===================== PROJECT CARD — PREVIEW IMAGE ===================== */}
      <div className="border-line bg-surface-2 relative aspect-[2/1] overflow-hidden border-b">
        {project.image ? (
          /* Your own screenshot from /public/projects/<repo>.png */
          <Image
            src={project.image}
            alt={`Preview of the ${project.title} project`}
            fill
            sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
            priority={priority}
            className="object-cover transition-transform duration-(--dur-slower) ease-(--ease-out) group-hover:scale-[1.04]"
          />
        ) : (
          /* Generated, theme-aware cover in the repo's language color */
          <div className="absolute inset-0 transition-transform duration-(--dur-slower) ease-(--ease-out) group-hover:scale-[1.04]">
            <ProjectCover name={project.name} color={project.languageColor} language={project.language} />
          </div>
        )}
      </div>

      {/* ===================== PROJECT CARD — TEXT ===================== */}
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex items-center justify-between gap-3">
          {/* Primary language with its color dot */}
          {project.language ? (
            <span className="label-mono text-fg-secondary inline-flex items-center gap-2">
              <span aria-hidden="true" className="size-2 rounded-full" style={{ background: project.languageColor }} />
              {project.language}
            </span>
          ) : (
            <span />
          )}
          <ArrowUpRight
            size={18}
            aria-hidden="true"
            className="text-fg-secondary group-hover:text-accent transition-[transform,color] duration-(--dur-base) ease-(--ease-out) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </div>

        <h3 className="font-serif text-[1.625rem] leading-tight">{project.title}</h3>
        <p className="text-fg-secondary line-clamp-3 text-[15px] leading-relaxed">{project.description}</p>

        {/* Topics as tags (first 4) */}
        {project.topics.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Topics">
            {project.topics.slice(0, 4).map((topic) => (
              <li key={topic} className="bg-surface-2 text-fg-secondary rounded-full px-2 py-0.5 font-mono text-[11px]">
                {topic}
              </li>
            ))}
          </ul>
        )}

        {/* Stars · forks · updated */}
        <p className="label-mono text-fg-secondary mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5" aria-label={`${project.stars} stars`}>
            <Star size={12} aria-hidden="true" /> {project.stars}
          </span>
          <span className="inline-flex items-center gap-1.5" aria-label={`${project.forks} forks`}>
            <GitFork size={12} aria-hidden="true" /> {project.forks}
          </span>
          <span>{project.updatedLabel}</span>
        </p>
      </div>

      {/* ===================== PROJECT CARD — ACTIONS ===================== */}
      <div className="border-line flex items-center justify-between gap-3 border-t px-6 py-4">
        {/* "Code" link — its ::after stretches over the WHOLE card, so clicking anywhere opens GitHub */}
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-fg-secondary hover:text-fg inline-flex items-center gap-2 text-sm transition-colors after:absolute after:inset-0 after:content-['']"
          aria-label={`${project.title} — view code on GitHub (opens in a new tab)`}
        >
          <CodeXml size={16} aria-hidden="true" />
          Code
        </a>

        {/* Live site button — only if the repo has a website. Sits ABOVE the card link. */}
        {project.liveUrl && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            data-cursor="Live ↗"
            className="bg-btn text-btn-fg hover:bg-btn-hover relative z-10 inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors"
            aria-label={`${project.title} — open the live site (opens in a new tab)`}
          >
            Live site
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}
