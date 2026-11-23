/**
 * PROJECTS — builds the offline fallback list of GitHub repos.
 *
 * Runs automatically before every `npm run build` (the "prebuild" script in
 * package.json). It saves your public repos to src/data/fallback-repos.json.
 * If GitHub is down or rate-limits the site later, the PROJECTS section shows
 * this saved copy instead of an empty/broken section.
 *
 * If this script itself can't reach GitHub, it keeps the existing file and
 * the build continues normally.
 *
 * Optional env var: GITHUB_TOKEN (higher rate limits).
 */
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = join(root, "src", "data", "fallback-repos.json");

/* Read the GitHub username from src/config/site.ts (githubUsername: "..."). */
const siteSource = await readFile(join(root, "src", "config", "site.ts"), "utf8");
const username = siteSource.match(/githubUsername:\s*"([^"]+)"/)?.[1];
if (!username) {
  console.warn("[fallback-repos] Could not find githubUsername in site.ts — skipping.");
  process.exit(0);
}

/* Only the fields the site uses are kept (smaller file). */
const KEEP = [
  "name",
  "html_url",
  "description",
  "homepage",
  "language",
  "topics",
  "stargazers_count",
  "forks_count",
  "fork",
  "archived",
  "has_pages",
  "updated_at",
  "pushed_at",
];

try {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-build" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(
    `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`,
    { headers, signal: AbortSignal.timeout(10_000) },
  );
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
  const repos = await res.json();
  const slim = repos.map((repo) => Object.fromEntries(KEEP.map((key) => [key, repo[key] ?? null])));
  await writeFile(outFile, `${JSON.stringify(slim, null, 2)}\n`);
  console.log(`[fallback-repos] Saved ${slim.length} repos to src/data/fallback-repos.json`);
} catch (error) {
  console.warn(`[fallback-repos] Could not refresh (${error.message}). Keeping the existing file.`);
}
