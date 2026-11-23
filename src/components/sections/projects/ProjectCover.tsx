/**
 * PROJECTS — GENERATED PROJECT COVER.
 *
 * The abstract cover image on each project card (instead of GitHub's
 * auto-generated social image). Same wireframe style as the SELECTED WORK
 * illustrations, drawn with theme colors (CSS variables) so it switches with
 * the theme, and accented with the repo's language color.
 *
 * Each repo always gets the same drawing: the layout (editor / terminal /
 * blocks) and the "code" lines are picked from a hash of the repo name.
 *
 * Want a real screenshot instead? Put /public/projects/<repo-name>.png in the
 * project — it's used automatically (see src/lib/github.ts → getCustomImage).
 * HOW TO ADD A LAYOUT: add a function below and include it in LAYOUTS.
 */
import type { ReactElement } from "react";

/* Theme colors (always via CSS variables). */
const C = {
  panel: "var(--surface)",
  panel2: "var(--surface-2)",
  line: "var(--line-strong)",
  faint: "var(--line)",
  muted: "var(--fg-muted)",
  ink: "var(--fg)",
};

/** Small seeded random generator → same repo name, same drawing. */
function seeded(name: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Each layout gets the repo name as `seed` and creates its OWN generator, so
   every render draws exactly the same picture (rendering must be pure — the
   server's HTML and the browser's render have to match). */
type LayoutProps = { accent: string; seed: string; label: string };

/** Rounded placeholder "text" bar. */
function Bar({ x, y, w, fill = C.muted, o = 0.45, h = 7 }: { x: number; y: number; w: number; fill?: string; o?: number; h?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} opacity={o} />;
}

/* ===================== LAYOUT 1 — CODE EDITOR ===================== */
function Editor({ accent, seed, label }: LayoutProps) {
  const rand = seeded(`${seed}:editor`);
  const rows = Array.from({ length: 8 }, () => ({ indent: Math.floor(rand() * 3), w: 60 + rand() * 200, hl: rand() > 0.72 }));
  return (
    <g>
      <rect x="40" y="36" width="560" height="264" rx="12" fill={C.panel} stroke={C.line} />
      {/* tabs */}
      <rect x="40" y="36" width="160" height="34" rx="12" fill={C.panel2} />
      <circle cx="62" cy="53" r="5" fill={accent} />
      <Bar x={76} y={49} w={90} o={0.5} />
      <line x1="40" y1="70" x2="600" y2="70" stroke={C.faint} />
      {/* gutter line numbers + code */}
      {rows.map((r, i) => (
        <g key={i}>
          <Bar x={58} y={88 + i * 26} w={14} o={0.25} />
          <Bar x={92 + r.indent * 24} y={88 + i * 26} w={r.w} fill={r.hl ? accent : C.muted} o={r.hl ? 0.85 : 0.4} />
          {rand() > 0.5 && <Bar x={92 + r.indent * 24 + r.w + 10} y={88 + i * 26} w={30 + rand() * 60} o={0.25} />}
        </g>
      ))}
      {/* language label */}
      <text x="584" y="288" textAnchor="end" fontFamily="var(--font-mono)" fontSize="13" letterSpacing="2" fill={C.ink} opacity="0.55">
        {label}
      </text>
    </g>
  );
}

/* ===================== LAYOUT 2 — TERMINAL ===================== */
function Terminal({ accent, seed, label }: LayoutProps) {
  const rand = seeded(`${seed}:terminal`);
  const lines = Array.from({ length: 6 }, () => 80 + rand() * 300);
  return (
    <g>
      <rect x="40" y="36" width="560" height="264" rx="12" fill={C.panel} stroke={C.line} />
      {[60, 76, 92].map((cx) => (
        <circle key={cx} cx={cx} cy="56" r="5" fill={C.muted} opacity="0.5" />
      ))}
      <line x1="40" y1="76" x2="600" y2="76" stroke={C.faint} />
      {lines.slice(0, 5).map((w, i) => (
        <g key={i}>
          <text x="62" y={110 + i * 30} fontFamily="var(--font-mono)" fontSize="16" fill={i % 2 === 0 ? accent : C.muted} opacity={i % 2 === 0 ? 0.9 : 0.6}>
            {i % 2 === 0 ? "$" : ">"}
          </text>
          <Bar x={84} y={100 + i * 30} w={w} o={i % 2 === 0 ? 0.55 : 0.3} />
        </g>
      ))}
      {/* blinking-style block cursor */}
      <rect x="84" y="250" width="12" height="18" fill={accent} opacity="0.85" />
      <text x="584" y="288" textAnchor="end" fontFamily="var(--font-mono)" fontSize="13" letterSpacing="2" fill={C.ink} opacity="0.55">
        {label}
      </text>
    </g>
  );
}

/* ===================== LAYOUT 3 — BLOCKS (structure / modules) ===================== */
function Blocks({ accent, seed, label }: LayoutProps) {
  const rand = seeded(`${seed}:blocks`);
  const highlight = Math.floor(rand() * 6);
  const boxes = [
    { x: 60, y: 50, w: 170, h: 110 },
    { x: 246, y: 50, w: 150, h: 110 },
    { x: 412, y: 50, w: 168, h: 110 },
    { x: 60, y: 186, w: 230, h: 100 },
    { x: 306, y: 186, w: 120, h: 100 },
    { x: 442, y: 186, w: 138, h: 100 },
  ];
  return (
    <g>
      {/* connectors */}
      <path d="M145 160 V186 M321 160 V186 M496 160 V186" stroke={C.line} strokeDasharray="3 4" />
      {boxes.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="10" fill={C.panel} stroke={i === highlight ? accent : C.faint} />
          <Bar x={b.x + 16} y={b.y + 18} w={b.w * (0.35 + rand() * 0.3)} fill={i === highlight ? accent : C.muted} o={i === highlight ? 0.85 : 0.45} />
          <Bar x={b.x + 16} y={b.y + 38} w={b.w * (0.25 + rand() * 0.4)} o={0.25} />
          <Bar x={b.x + 16} y={b.y + 54} w={b.w * (0.2 + rand() * 0.35)} o={0.25} />
        </g>
      ))}
      <text x="580" y="312" textAnchor="end" fontFamily="var(--font-mono)" fontSize="13" letterSpacing="2" fill={C.ink} opacity="0.55">
        {label}
      </text>
    </g>
  );
}

const LAYOUTS: ((props: LayoutProps) => ReactElement)[] = [Editor, Terminal, Blocks];

type ProjectCoverProps = {
  /** Repo name — decides the layout and details. */
  name: string;
  /** Language color (e.g. "#f34b7d" for C++). */
  color: string;
  /** Text shown small in the corner, e.g. "C++". */
  language: string | null;
};

/** ProjectCover — decorative SVG filling its parent (aspect 2:1). */
export function ProjectCover({ name, color, language }: ProjectCoverProps) {
  const Layout = LAYOUTS[Math.floor(seeded(name)() * LAYOUTS.length)] ?? Editor;
  const gradientId = `cover-glow-${name.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        {/* Soft glow in the language color behind the drawing */}
        <radialGradient id={gradientId} cx="85%" cy="10%" r="80%">
          <stop offset="0" stopColor={color} stopOpacity="0.28" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="320" fill={C.panel2} />
      <rect width="640" height="320" fill={`url(#${gradientId})`} />
      <Layout accent={color} seed={name} label={(language ?? "code").toUpperCase()} />
    </svg>
  );
}
