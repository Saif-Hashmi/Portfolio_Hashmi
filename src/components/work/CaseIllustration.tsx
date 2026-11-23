/**
 * CASE ILLUSTRATION — the abstract, generated "UI wireframe" drawings shown for
 * each case study in SELECTED WORK and on /work/[slug] pages.
 *
 * They are NOT screenshots: no real data, no real UI. Just SVG shapes drawn in
 * the current theme's colors (CSS variables), so they switch with the theme.
 *
 * Which drawing a case study uses: src/config/case-studies.ts → illustration.
 * HOW TO ADD A NEW DRAWING: add a function below and a case in <CaseIllustration>.
 */
import type { ReactElement, ReactNode } from "react";
import type { IllustrationKind } from "@/config/case-studies";

/* Shared colors (CSS variables → always theme-aware). */
const C = {
  panel: "var(--surface)",
  panel2: "var(--surface-2)",
  line: "var(--line-strong)",
  faint: "var(--line)",
  ink: "var(--fg)",
  muted: "var(--fg-muted)",
  accent: "var(--accent)",
  ok: "var(--success)",
};

/** A rounded "text line" placeholder bar. */
function Bar({ x, y, w, h = 6, fill = C.muted, o = 0.5 }: { x: number; y: number; w: number; h?: number; fill?: string; o?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} opacity={o} />;
}

/** Common window chrome: outer frame + top bar with three dots. */
function Window({ children, title = 120 }: { children: ReactNode; title?: number }) {
  return (
    <g>
      <rect x="20" y="20" width="600" height="360" rx="14" fill={C.panel} stroke={C.line} />
      <line x1="20" y1="56" x2="620" y2="56" stroke={C.faint} />
      {[40, 54, 68].map((cx) => (
        <circle key={cx} cx={cx} cy="38" r="4" fill={C.muted} opacity="0.5" />
      ))}
      <Bar x={260} y={35} w={title} o={0.35} />
      {children}
    </g>
  );
}

/* ===================== 01 — STATUS WALL: big number tiles ===================== */
function StatusWall() {
  const tiles = [
    { n: "24", hl: false },
    { n: "08", hl: true },
    { n: "13", hl: false },
    { n: "05", hl: false },
    { n: "31", hl: false },
    { n: "02", hl: false },
  ];
  return (
    <Window>
      {tiles.map((t, i) => {
        const x = 44 + (i % 3) * 188;
        const y = 76 + Math.floor(i / 3) * 148;
        return (
          <g key={i}>
            <rect x={x} y={y} width="176" height="132" rx="10" fill={C.panel2} stroke={t.hl ? C.accent : C.faint} />
            <Bar x={x + 16} y={y + 18} w={70} o={0.45} />
            <text x={x + 16} y={y + 96} fontFamily="var(--font-serif)" fontSize="64" fill={t.hl ? C.accent : C.ink} opacity={t.hl ? 1 : 0.85}>
              {t.n}
            </text>
            <circle cx={x + 156} cy={y + 22} r="5" fill={t.hl ? C.accent : C.ok} opacity="0.8" />
          </g>
        );
      })}
    </Window>
  );
}

/* ===================== 02 — CONTROL CENTER: search + breakdown ===================== */
function ControlCenter() {
  const bars = [0.85, 0.55, 0.7, 0.3, 0.45];
  return (
    <Window>
      {/* search row */}
      <rect x="44" y="76" width="300" height="36" rx="8" fill={C.panel2} stroke={C.faint} />
      <circle cx="64" cy="94" r="7" fill="none" stroke={C.muted} strokeWidth="2" />
      <Bar x={82} y={91} w={120} o={0.4} />
      {[360, 452].map((x) => (
        <g key={x}>
          <rect x={x} y="76" width="84" height="36" rx="18" fill="none" stroke={C.line} />
          <Bar x={x + 18} y={91} w={48} o={0.45} />
        </g>
      ))}
      <rect x="548" y="76" width="48" height="36" rx="8" fill={C.accent} />
      {/* breakdown bars */}
      {bars.map((v, i) => (
        <g key={i}>
          <Bar x={44} y={150 + i * 42} w={90} o={0.45} />
          <rect x="150" y={144 + i * 42} width={420} height="18" rx="4" fill={C.panel2} />
          <rect x="150" y={144 + i * 42} width={420 * v} height="18" rx="4" fill={i === 0 ? C.accent : C.muted} opacity={i === 0 ? 0.9 : 0.45} />
        </g>
      ))}
    </Window>
  );
}

/* ===================== 03 — FILE MONITOR: alert + table ===================== */
function FileMonitor() {
  return (
    <Window>
      <rect x="44" y="74" width="552" height="40" rx="8" fill={C.accent} opacity="0.14" stroke={C.accent} />
      <circle cx="66" cy="94" r="6" fill={C.accent} />
      <Bar x={84} y={91} w={220} fill={C.accent} o={0.7} />
      {/* table header */}
      {[44, 220, 380, 500].map((x, i) => (
        <Bar key={x} x={x} y={136} w={[90, 70, 60, 50][i] ?? 50} o={0.3} />
      ))}
      {Array.from({ length: 6 }, (_, r) => {
        const y = 160 + r * 34;
        const stuck = r === 0 || r === 3;
        return (
          <g key={r}>
            <line x1="44" y1={y} x2="596" y2={y} stroke={C.faint} />
            <circle cx="52" cy={y + 17} r="4" fill={stuck ? C.accent : C.ok} />
            <Bar x={66} y={y + 14} w={130 - (r % 3) * 18} o={0.5} />
            <Bar x={220} y={y + 14} w={90} o={0.35} />
            <Bar x={380} y={y + 14} w={60} o={0.35} />
            <rect x="500" y={y + 8} width="64" height="18" rx="9" fill="none" stroke={stuck ? C.accent : C.line} />
          </g>
        );
      })}
    </Window>
  );
}

/* ===================== 04 — DISPLAY WALL: TV with rotating panes ===================== */
function DisplayWall() {
  return (
    <g>
      {/* TV frame */}
      <rect x="40" y="30" width="560" height="320" rx="16" fill={C.panel} stroke={C.line} />
      <rect x="56" y="46" width="528" height="288" rx="8" fill={C.panel2} />
      {/* stacked panes = rotating dashboards */}
      <rect x="150" y="80" width="400" height="220" rx="8" fill={C.panel} stroke={C.faint} opacity="0.6" />
      <rect x="120" y="96" width="400" height="220" rx="8" fill={C.panel} stroke={C.faint} opacity="0.8" />
      <rect x="90" y="112" width="400" height="200" rx="8" fill={C.panel} stroke={C.line} />
      <Bar x={110} y={132} w={140} o={0.45} />
      {/* mini chart in front pane */}
      <polyline
        points="110,280 160,250 210,262 260,214 310,228 360,186 410,198 460,160"
        fill="none"
        stroke={C.accent}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* progress + dots */}
      <rect x="56" y="330" width="528" height="4" fill={C.faint} />
      <rect x="56" y="330" width="210" height="4" fill={C.accent} />
      {[290, 310, 330].map((cx, i) => (
        <circle key={cx} cx={cx} cy="370" r="5" fill={i === 0 ? C.accent : C.muted} opacity={i === 0 ? 1 : 0.5} />
      ))}
    </g>
  );
}

/* ===================== 05 — STORAGE MONITOR: server tiles + shift chart ===================== */
function StorageMonitor() {
  const shifts = [0.5, 0.8, 0.65, 0.35, 0.9, 0.6];
  return (
    <Window>
      {[0, 1, 2, 3].map((i) => {
        const x = 44 + i * 140;
        return (
          <g key={i}>
            <rect x={x} y="76" width="128" height="84" rx="10" fill={C.panel2} stroke={i === 1 ? C.accent : C.faint} />
            <Bar x={x + 14} y={92} w={60} o={0.4} />
            <text x={x + 14} y="144" fontFamily="var(--font-serif)" fontSize="36" fill={i === 1 ? C.accent : C.ink} opacity="0.85">
              {["12", "47", "03", "19"][i]}
            </text>
          </g>
        );
      })}
      {/* shift in/out bars */}
      <line x1="44" y1="350" x2="596" y2="350" stroke={C.faint} />
      {shifts.map((v, i) => {
        const x = 64 + i * 90;
        return (
          <g key={i}>
            <rect x={x} y={350 - 150 * v} width="26" height={150 * v} rx="4" fill={C.accent} opacity="0.85" />
            <rect x={x + 32} y={350 - 120 * (1 - v * 0.5)} width="26" height={120 * (1 - v * 0.5)} rx="4" fill={C.muted} opacity="0.45" />
          </g>
        );
      })}
    </Window>
  );
}

/**
 * CaseIllustration — picks the right drawing.
 * @param kind - from case-studies.ts
 * @param label - accessible description (e.g. "Abstract illustration of the Ticket Status Wall")
 */
export function CaseIllustration({ kind, label }: { kind: IllustrationKind; label: string }) {
  const drawings: Record<IllustrationKind, () => ReactElement> = {
    "status-wall": StatusWall,
    "control-center": ControlCenter,
    "file-monitor": FileMonitor,
    "display-wall": DisplayWall,
    "storage-monitor": StorageMonitor,
  };
  const Drawing = drawings[kind];
  return (
    <svg viewBox="0 0 640 400" role="img" aria-label={label} className="block h-auto w-full">
      <Drawing />
    </svg>
  );
}
