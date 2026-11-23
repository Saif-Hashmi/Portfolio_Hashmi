/**
 * ============================================================================
 * CASE STUDIES — content for the SELECTED WORK section and the /work/[slug]
 * case study pages.
 * ============================================================================
 *
 * These are anonymized professional projects: NO company names, client names,
 * real data or screenshots. Impact is qualitative — never invent numbers.
 *
 * HOW TO ADD / EDIT A CASE STUDY
 *  • Copy one object in the `caseStudies` array and change the text.
 *  • `slug` becomes the URL: /work/<slug>  (lowercase, dashes, unique).
 *  • `illustration` picks one of the generated wireframe drawings in
 *    src/components/work/CaseIllustration.tsx.
 *  • `architecture` draws the boxes-and-arrows diagram on the detail page:
 *    nodes are placed on a small grid (col 0–3, row 0–2); edges connect node ids.
 * ============================================================================
 */

export type IllustrationKind =
  | "status-wall"
  | "control-center"
  | "file-monitor"
  | "display-wall"
  | "storage-monitor";

export type ArchitectureNode = {
  id: string;
  label: string;
  /** Small second line, e.g. "Node.js / Express". */
  sub?: string;
  col: number;
  row: number;
};

export type CaseStudy = {
  slug: string;
  title: string;
  /** One line under the title in SELECTED WORK. */
  oneLiner: string;
  /** Short category shown in mono, e.g. "Real-time dashboard". */
  kind: string;
  stack: string[];
  /** Detail page — opening paragraph. */
  overview: string;
  /** Problem → What I built → Impact (spec format). */
  problem: string;
  built: string[];
  /** How the work was approached, step by step. */
  approach: { title: string; text: string }[];
  /** Qualitative outcome — no invented metrics. */
  impact: string[];
  architecture: { nodes: ArchitectureNode[]; edges: [string, string][] };
  illustration: IllustrationKind;
};

export const caseStudies: CaseStudy[] = [
  /* ------------------------------------------------------------------ 01 */
  {
    slug: "ticket-status-wall",
    title: "Ticket Status Wall",
    oneLiner: "A real-time wall display that shows support teams where every ticket stands — at a glance, from across the room.",
    kind: "Real-time dashboard",
    stack: ["Node.js", "Express", "REST APIs", "Vanilla JS", "CSS"],
    overview:
      "Support teams needed a shared, always-on picture of their queue. I built a real-time dashboard designed specifically for wall-mounted displays: big numbers, clear status colors, and zero interaction required.",
    problem:
      "Ticket counts lived inside the issue tracker, behind filters and clicks. To know how busy the queue was, someone had to open it and look — so the team's shared sense of 'how are we doing right now' was always a step behind.",
    built: [
      "A Node.js / Express service that queries the issue tracker's REST API and aggregates ticket counts by status.",
      "A lightweight front end that refreshes on its own and is readable from across the room: oversized numerals, high-contrast status colors, no scrolling.",
      "Layout tuned for TV resolutions and long uptimes — it can run all day without anyone touching it.",
    ],
    approach: [
      { title: "Start from the viewing distance", text: "Designed for a TV several meters away first, then made sure it still reads well on a laptop." },
      { title: "Aggregate on the server", text: "The server does the counting and caching, so the display only receives a small, ready-to-render summary." },
      { title: "Make it self-sufficient", text: "Automatic refresh and graceful handling of API hiccups, so the wall never shows a broken state." },
    ],
    impact: [
      "The team can see the state of the queue without opening the tracker.",
      "Spikes in a particular status become visible as they happen, not after someone notices.",
      "Became a shared reference point in the room — a starting point for quick stand-up conversations.",
    ],
    architecture: {
      nodes: [
        { id: "tracker", label: "Issue tracker", sub: "REST API", col: 0, row: 1 },
        { id: "server", label: "Aggregator", sub: "Node.js / Express", col: 1, row: 1 },
        { id: "cache", label: "In-memory cache", sub: "short TTL", col: 2, row: 0 },
        { id: "wall", label: "Wall display", sub: "auto-refreshing UI", col: 2, row: 2 },
      ],
      edges: [
        ["tracker", "server"],
        ["server", "cache"],
        ["server", "wall"],
      ],
    },
    illustration: "status-wall",
  },

  /* ------------------------------------------------------------------ 02 */
  {
    slug: "ticket-control-center",
    title: "Ticket Control Center",
    oneLiner: "Search tickets by project and date range, then see the status breakdown instantly.",
    kind: "Search & reporting tool",
    stack: ["Node.js", "Express", "Vanilla JS", "REST APIs"],
    overview:
      "A focused internal tool for answering the questions support leads ask every week: what came in for this project, over this period, and where does it stand now?",
    problem:
      "Answering simple reporting questions meant building filters by hand in the issue tracker every time. It was slow, easy to get subtly wrong, and hard to share with others.",
    built: [
      "A search interface for picking a project and a date range, built with vanilla JavaScript for speed and zero build tooling.",
      "An Express back end that turns those choices into issue-tracker queries and returns a clean status breakdown.",
      "Results presented as a compact summary plus a breakdown chart, so the answer is visible before you start reading.",
    ],
    approach: [
      { title: "Shape the questions first", text: "Collected the recurring questions and designed the inputs around them, instead of exposing every possible filter." },
      { title: "Keep the client tiny", text: "Plain HTML, CSS and JavaScript — fast to load and easy for the team to maintain." },
      { title: "Make results shareable", text: "Inputs map to a consistent query so the same view can be reproduced later." },
    ],
    impact: [
      "Routine reporting questions are answered in a couple of clicks.",
      "Everyone works from the same breakdown, which reduces back-and-forth about the numbers.",
    ],
    architecture: {
      nodes: [
        { id: "ui", label: "Search UI", sub: "Vanilla JS", col: 0, row: 1 },
        { id: "api", label: "Query service", sub: "Node.js / Express", col: 1, row: 1 },
        { id: "tracker", label: "Issue tracker", sub: "REST API", col: 2, row: 1 },
      ],
      edges: [
        ["ui", "api"],
        ["api", "tracker"],
      ],
    },
    illustration: "control-center",
  },

  /* ------------------------------------------------------------------ 03 */
  {
    slug: "stuck-file-monitor",
    title: "Stuck File Monitor",
    oneLiner: "Detects EDI files stuck in cloud storage and surfaces them to support engineers before anyone has to ask.",
    kind: "Monitoring dashboard",
    stack: ["ASP.NET Core", "Razor Pages", "C#", "Azure Storage"],
    overview:
      "In a B2B integration platform, files move through storage on their way between trading partners. When one gets stuck, someone needs to know. This dashboard makes stuck files visible to the people who can fix them.",
    problem:
      "Files that stalled in storage were often discovered late — sometimes only when a partner asked where their document was. Finding them meant manually browsing storage containers.",
    built: [
      "An ASP.NET Core (Razor Pages) dashboard that scans Azure Storage locations for files that have been sitting longer than expected.",
      "Clear status grouping so engineers see what's stuck, where, and for how long — at a glance.",
      "A layout built for support engineers: dense, scannable tables with the most important columns first.",
    ],
    approach: [
      { title: "Define 'stuck'", text: "Worked out sensible age thresholds per location so the dashboard flags real problems instead of noise." },
      { title: "Read-only by design", text: "The monitor only observes storage; it never moves or changes files, which keeps it safe to run continuously." },
      { title: "Optimise for triage", text: "Sorted and grouped results so the most urgent items always sit at the top." },
    ],
    impact: [
      "Stuck files are noticed proactively instead of being reported by partners.",
      "Engineers no longer need to browse storage manually to find problems.",
    ],
    architecture: {
      nodes: [
        { id: "storage", label: "Azure Storage", sub: "EDI file locations", col: 0, row: 1 },
        { id: "scanner", label: "Scanner", sub: "age thresholds", col: 1, row: 1 },
        { id: "app", label: "Dashboard", sub: "ASP.NET Core Razor Pages", col: 2, row: 1 },
        { id: "eng", label: "Support engineers", sub: "triage", col: 3, row: 1 },
      ],
      edges: [
        ["storage", "scanner"],
        ["scanner", "app"],
        ["app", "eng"],
      ],
    },
    illustration: "file-monitor",
  },

  /* ------------------------------------------------------------------ 04 */
  {
    slug: "engineering-display-wall",
    title: "Engineering Display Wall",
    oneLiner: "A full-screen wall that rotates through engineering dashboards on the office TVs.",
    kind: "Display system",
    stack: ["JavaScript", "HTML5", "CSS3"],
    overview:
      "Several useful dashboards existed, but each lived in its own browser tab. The display wall brings them together on shared office screens, cycling through them automatically.",
    problem:
      "Office TVs showed one static page at a time, and switching between dashboards required someone to walk over with a keyboard.",
    built: [
      "A full-screen page that loads a configurable list of dashboards in iframes and rotates through them on a timer.",
      "Smooth transitions and a subtle progress indicator so viewers know what's coming next.",
      "Preloading of the next dashboard so every switch is instant and clean.",
    ],
    approach: [
      { title: "Configuration over code", text: "Dashboards and timings live in a simple list, so adding a screen doesn't require touching the logic." },
      { title: "Never show a blank", text: "Each frame is loaded before it's revealed, avoiding white flashes on big screens." },
    ],
    impact: [
      "Multiple dashboards share the same screens without anyone switching them manually.",
      "Made existing internal tools far more visible across the office.",
    ],
    architecture: {
      nodes: [
        { id: "config", label: "Screen list", sub: "URLs + timings", col: 0, row: 1 },
        { id: "rotator", label: "Rotator", sub: "preload + transition", col: 1, row: 1 },
        { id: "dash1", label: "Dashboard A", sub: "iframe", col: 2, row: 0 },
        { id: "dash2", label: "Dashboard B", sub: "iframe", col: 2, row: 2 },
        { id: "tv", label: "Office TVs", sub: "full screen", col: 3, row: 1 },
      ],
      edges: [
        ["config", "rotator"],
        ["rotator", "dash1"],
        ["rotator", "dash2"],
        ["dash1", "tv"],
        ["dash2", "tv"],
      ],
    },
    illustration: "display-wall",
  },

  /* ------------------------------------------------------------------ 05 */
  {
    slug: "storage-monitor-throughput",
    title: "FTP/SFTP Storage Monitor & Throughput Counter",
    oneLiner: "Dashboards that track remote file counts per server and shift-based inbound/outbound volumes.",
    kind: "Monitoring & reporting",
    stack: ["Node.js", "Express", "FTP / SFTP", "Vanilla JS"],
    overview:
      "Two related dashboards for operations teams: one watches how many files are waiting on each remote FTP/SFTP server, the other counts how much traffic moved in and out during each shift.",
    problem:
      "There was no simple way to see whether files were piling up on remote servers, or how busy a given shift had been — both were answered by logging in and counting.",
    built: [
      "A storage monitor that connects to configured FTP/SFTP servers and reports file counts per server and folder.",
      "A throughput counter that groups inbound and outbound volumes into shift windows, so teams can compare shifts fairly.",
      "Clean, glanceable visuals: per-server tiles and a shift timeline.",
    ],
    approach: [
      { title: "Respect the remote servers", text: "Polling is spaced out and read-only, so monitoring never puts load on partner systems." },
      { title: "Speak the team's language", text: "Volumes are grouped by the shifts people actually work, not arbitrary calendar hours." },
    ],
    impact: [
      "File build-ups on remote servers are spotted early.",
      "Shift handovers start from shared, consistent numbers instead of estimates.",
    ],
    architecture: {
      nodes: [
        { id: "ftp", label: "FTP / SFTP servers", sub: "remote", col: 0, row: 1 },
        { id: "poller", label: "Poller", sub: "Node.js", col: 1, row: 1 },
        { id: "counts", label: "File counts", sub: "per server", col: 2, row: 0 },
        { id: "shifts", label: "Shift totals", sub: "in / out", col: 2, row: 2 },
        { id: "dash", label: "Dashboards", sub: "Express + JS", col: 3, row: 1 },
      ],
      edges: [
        ["ftp", "poller"],
        ["poller", "counts"],
        ["poller", "shifts"],
        ["counts", "dash"],
        ["shifts", "dash"],
      ],
    },
    illustration: "storage-monitor",
  },
];

/** Finds a case study by its URL slug. */
export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}
