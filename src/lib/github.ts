/**
 * GITHUB — fetches your public repos and contribution calendar for the
 * PROJECTS section (and the "projects on GitHub" number in ABOUT).
 *
 *  • Fetched on the server with ISR: refreshed at most once per hour, so new
 *    repos appear automatically within an hour — no redeploy needed.
 *  • Optional GITHUB_TOKEN env var raises GitHub's rate limit.
 *  • If GitHub fails or rate-limits, falls back to src/data/fallback-repos.json
 *    (refreshed on every build by scripts/fetch-github-fallback.mjs).
 *
 * Settings (exclude/feature repos, manual live links, custom preview images):
 * src/config/site.ts → github.
 */
import "server-only";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { cache } from "react";
import { site } from "@/config/site";
import { prettifyName } from "@/lib/utils";
import { DEFAULT_LANGUAGE_COLOR, LANGUAGE_COLORS } from "@/lib/language-colors";
import fallbackRepos from "@/data/fallback-repos.json";

/* Refresh interval for GitHub data, in seconds (spec: 1 hour). */
const REVALIDATE_SECONDS = 3600;

/* ===================== TYPES ===================== */

/** The fields we use from GitHub's "list repositories" API. */
export type GitHubRepo = {
  name: string;
  html_url: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  topics?: string[] | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  has_pages: boolean;
  updated_at: string;
  pushed_at: string | null;
};

/** A repo, cleaned up and ready for a project card. */
export type Project = {
  /** Repo name, e.g. "my-cool-app". */
  name: string;
  /** Pretty title, e.g. "My Cool App". */
  title: string;
  description: string;
  /** GitHub page of the repo. */
  url: string;
  /** Live website, if any (see detectLiveUrl). */
  liveUrl: string | null;
  language: string | null;
  languageColor: string;
  topics: string[];
  stars: number;
  forks: number;
  /** ISO date of the last update. */
  updatedAt: string;
  /** "Updated 3 days ago". */
  updatedLabel: string;
  /**
   * Custom preview image (path in /public), or null → the card draws a
   * generated cover (ProjectCover.tsx) in the repo's language color.
   */
  image: string | null;
  /** Pinned via site.ts → github.featuredRepos. */
  featured: boolean;
};

export type ProjectsResult = {
  projects: Project[];
  /** "live" = fresh from GitHub, "fallback" = saved copy. */
  source: "live" | "fallback";
};

export type ContributionDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
export type Contributions = { total: number; days: ContributionDay[] };

/* ===================== HELPERS ===================== */

/** Request headers for the GitHub API (adds the token when available). */
function githubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-site",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return headers;
}

/* Image types accepted in /public/projects (checked in this order). */
const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp"];

/**
 * Lists the files in /public/projects once (at build / revalidation time).
 * next.config.ts includes this folder in the server bundle so it also works
 * when Vercel refreshes the page later (ISR).
 */
const listProjectImages = cache((): Set<string> => {
  try {
    return new Set(readdirSync(join(process.cwd(), "public", "projects")));
  } catch {
    return new Set();
  }
});

/**
 * Finds a custom preview image for a repo:
 *  1. site.ts → github.previewImages (explicit path)
 *  2. /public/projects/<repo>.png (or .jpg / .jpeg / .webp)
 * @returns a public path like "/projects/my-app.png", or null (→ generated cover)
 */
export function getCustomImage(repoName: string): string | null {
  const fromConfig = site.github.previewImages[repoName];
  if (fromConfig) return fromConfig;
  const files = listProjectImages();
  for (const ext of IMAGE_EXTENSIONS) {
    if (files.has(`${repoName}.${ext}`)) return `/projects/${repoName}.${ext}`;
  }
  return null;
}

/** Makes sure a homepage value is a usable absolute URL. */
function normalizeUrl(value: string | null | undefined): string | null {
  if (!value || !value.trim()) return null;
  const url = value.trim();
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

/**
 * Finds a repo's live website, in this order:
 *  1. the repo's "Website" field on GitHub (homepage)
 *  2. GitHub Pages (has_pages) → https://<user>.github.io/<repo>/
 *  3. manual override in site.ts → github.liveUrls
 * @returns the URL, or null if there's no live site
 */
export function detectLiveUrl(repo: GitHubRepo): string | null {
  const fromHomepage = normalizeUrl(repo.homepage);
  if (fromHomepage) return fromHomepage;
  if (repo.has_pages) {
    return `https://${site.links.githubUsername.toLowerCase()}.github.io/${repo.name}/`;
  }
  return site.github.liveUrls[repo.name] ?? null;
}

/** "Updated 3 days ago" from an ISO date. */
export function relativeUpdated(iso: string, now = Date.now()): string {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return `Updated ${rtf.format(Math.round(seconds / size), unit)}`;
  }
  return "Updated just now";
}

/**
 * Turns raw GitHub repos into sorted, filtered project cards.
 * Filters: forks (unless includeForks), archived, the profile README repo,
 * and anything in excludeRepos. Featured repos come first.
 */
export function normalizeRepos(repos: GitHubRepo[]): Project[] {
  const { includeForks, excludeRepos, featuredRepos } = site.github;
  const username = site.links.githubUsername;
  const profileRepo = username.toLowerCase();

  const projects = repos
    .filter((repo) => includeForks || !repo.fork)
    .filter((repo) => !repo.archived)
    .filter((repo) => repo.name.toLowerCase() !== profileRepo)
    .filter((repo) => !excludeRepos.includes(repo.name))
    .map<Project>((repo) => {
      const updatedAt = repo.pushed_at ?? repo.updated_at;
      return {
        name: repo.name,
        title: prettifyName(repo.name),
        description: repo.description?.trim() || "No description yet.",
        url: repo.html_url,
        liveUrl: detectLiveUrl(repo),
        language: repo.language,
        languageColor: (repo.language && LANGUAGE_COLORS[repo.language]) || DEFAULT_LANGUAGE_COLOR,
        topics: repo.topics ?? [],
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        updatedAt,
        updatedLabel: relativeUpdated(updatedAt),
        // Your own image if provided, otherwise null → generated cover.
        image: getCustomImage(repo.name),
        featured: featuredRepos.includes(repo.name),
      };
    });

  // Featured first (in the order listed in site.ts), then most recently updated.
  return projects.sort((a, b) => {
    const fa = featuredRepos.indexOf(a.name);
    const fb = featuredRepos.indexOf(b.name);
    if (fa !== -1 || fb !== -1) return (fa === -1 ? Infinity : fa) - (fb === -1 ? Infinity : fb);
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

/* ===================== FETCHERS ===================== */

/**
 * Gets your projects from GitHub (or the saved fallback).
 * Wrapped in React `cache` so ABOUT and PROJECTS share one request per render.
 */
export const getProjects = cache(async (): Promise<ProjectsResult> => {
  const url = `https://api.github.com/users/${site.links.githubUsername}/repos?per_page=100&sort=updated`;
  try {
    const res = await fetch(url, {
      headers: githubHeaders(),
      next: { revalidate: REVALIDATE_SECONDS, tags: ["github-repos"] },
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const data: unknown = await res.json();
    if (!Array.isArray(data)) throw new Error("Unexpected GitHub response");
    return { projects: normalizeRepos(data as GitHubRepo[]), source: "live" };
  } catch (error) {
    console.warn(`[github] Using fallback repos: ${(error as Error).message}`);
    return { projects: normalizeRepos(fallbackRepos as GitHubRepo[]), source: "fallback" };
  }
});

/**
 * Gets the last year of contributions (for the heatmap).
 * @returns contributions, or null if the API is unavailable (graph is hidden)
 */
export const getContributions = cache(async (): Promise<Contributions | null> => {
  const url = `https://github-contributions-api.jogruber.de/v4/${site.links.githubUsername}?y=last`;
  try {
    const res = await fetch(url, {
      next: { revalidate: REVALIDATE_SECONDS, tags: ["github-contributions"] },
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) throw new Error(`Contributions API ${res.status}`);
    const data = (await res.json()) as {
      total?: Record<string, number>;
      contributions?: ContributionDay[];
    };
    if (!Array.isArray(data.contributions)) throw new Error("Unexpected contributions response");
    const total = data.total?.lastYear ?? data.contributions.reduce((sum, d) => sum + d.count, 0);
    return { total, days: data.contributions };
  } catch (error) {
    console.warn(`[github] Contributions unavailable: ${(error as Error).message}`);
    return null;
  }
});
