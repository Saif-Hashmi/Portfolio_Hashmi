/**
 * ARCHITECTURE DIAGRAM — the simple boxes-and-arrows drawing on each case
 * study page (/work/[slug]), built from src/config/case-studies.ts → architecture.
 *
 *   nodes: boxes placed on a small grid (col 0–3 left→right, row 0–2 top→bottom)
 *   edges: arrows from one node id to another
 *
 * Theme-aware (CSS variables). Arrows carry a slow dashed "data flow"
 * (turned off for reduced motion — CSS "ARCHITECTURE FLOW" in globals.css).
 * Screen readers get a plain text version of the flow.
 *
 * HOW TO CHANGE box size / spacing: BOX_W, BOX_H, GAP_X, GAP_Y.
 */
import type { CaseStudy } from "@/config/case-studies";

const BOX_W = 190;
const BOX_H = 74;
const GAP_X = 84;
const GAP_Y = 34;
const PAD = 12;

/** ArchitectureDiagram */
export function ArchitectureDiagram({ study }: { study: CaseStudy }) {
  const { nodes, edges } = study.architecture;
  const cols = Math.max(...nodes.map((n) => n.col)) + 1;
  const rows = Math.max(...nodes.map((n) => n.row)) + 1;
  const width = cols * BOX_W + (cols - 1) * GAP_X + PAD * 2;
  const height = rows * BOX_H + (rows - 1) * GAP_Y + PAD * 2;

  /** Top-left corner of a node's box. */
  const pos = (col: number, row: number) => ({
    x: PAD + col * (BOX_W + GAP_X),
    y: PAD + row * (BOX_H + GAP_Y),
  });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const markerId = `arrow-${study.slug}`;

  /** Builds the arrow path between two nodes (elbow line, left → right). */
  const edgePath = (fromId: string, toId: string): string | null => {
    const a = byId.get(fromId);
    const b = byId.get(toId);
    if (!a || !b) return null;
    const pa = pos(a.col, a.row);
    const pb = pos(b.col, b.row);
    if (b.col === a.col) {
      // Same column → vertical arrow.
      const x = pa.x + BOX_W / 2;
      const down = b.row > a.row;
      return `M ${x} ${down ? pa.y + BOX_H : pa.y} V ${down ? pb.y - 4 : pb.y + BOX_H + 4}`;
    }
    const x1 = pa.x + BOX_W;
    const y1 = pa.y + BOX_H / 2;
    const x2 = pb.x - 4;
    const y2 = pb.y + BOX_H / 2;
    const mid = x1 + (x2 - x1) / 2;
    return y1 === y2 ? `M ${x1} ${y1} H ${x2}` : `M ${x1} ${y1} H ${mid} V ${y2} H ${x2}`;
  };

  return (
    <figure>
      {/* Wide diagrams scroll sideways on phones.
          tabIndex + role/label: keyboard users can focus it and scroll with ← → */}
      <div className="overflow-x-auto pb-2" data-lenis-prevent tabIndex={0} role="region" aria-label={`${study.title} architecture (scrollable)`}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto w-full min-w-[620px]"
          role="img"
          aria-label={`Architecture diagram of the ${study.title}`}
        >
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="var(--accent)" />
            </marker>
          </defs>

          {/* Arrows (under the boxes) */}
          {edges.map(([from, to]) => {
            const d = edgePath(from, to);
            if (!d) return null;
            return (
              <g key={`${from}-${to}`}>
                <path d={d} fill="none" stroke="var(--line-strong)" strokeWidth="1.5" markerEnd={`url(#${markerId})`} />
                {/* Moving dashes on top = "data flowing" */}
                <path d={d} fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="4 10" className="arch-flow" opacity="0.8" />
              </g>
            );
          })}

          {/* Boxes */}
          {nodes.map((node, i) => {
            const { x, y } = pos(node.col, node.row);
            const first = i === 0;
            return (
              <g key={node.id}>
                <rect x={x} y={y} width={BOX_W} height={BOX_H} rx="10" fill="var(--surface)" stroke={first ? "var(--accent)" : "var(--line-strong)"} />
                <text x={x + 16} y={y + 32} fontFamily="var(--font-serif)" fontSize="19" fill="var(--fg)">
                  {node.label}
                </text>
                {node.sub && (
                  <text x={x + 16} y={y + 54} fontFamily="var(--font-mono)" fontSize="10.5" letterSpacing="0.6" fill="var(--fg-secondary)">
                    {node.sub.toUpperCase()}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Text version of the diagram for screen readers */}
      <figcaption className="sr-only">
        <ul>
          {edges.map(([from, to]) => (
            <li key={`${from}-${to}`}>
              {byId.get(from)?.label} → {byId.get(to)?.label}
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
