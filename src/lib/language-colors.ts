/**
 * LANGUAGE COLORS — the little colored dot next to each repo's language in
 * PROJECTS (same colors GitHub uses). Add a language here if yours is missing;
 * unknown languages get a neutral gray dot.
 */
export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  HTML: "#e34c26",
  CSS: "#663399",
  SCSS: "#c6538c",
  Python: "#3572A5",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Java: "#b07219",
  Go: "#00ADD8",
  Rust: "#dea584",
  PHP: "#4F5D95",
  Ruby: "#701516",
  Assembly: "#6E4C13",
  Shell: "#89e051",
  PowerShell: "#012456",
  Kotlin: "#A97BFF",
  Swift: "#F05138",
  Dart: "#00B4AB",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  "Jupyter Notebook": "#DA5B0B",
  Dockerfile: "#384d54",
};

/* Neutral fallback color for languages not in the list. */
export const DEFAULT_LANGUAGE_COLOR = "#8b8b8b";
