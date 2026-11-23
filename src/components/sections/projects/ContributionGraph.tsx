/**
 * PROJECTS — GITHUB CONTRIBUTION GRAPH.
 *
 * Your last year of GitHub activity as a custom heatmap (not an embedded
 * image): one small square per day, columns = weeks. Colors are the theme
 * accent at 5 intensity levels, so it matches both themes.
 *
 * Data: src/lib/github.ts → getContributions (refreshed hourly).
 * If the API is down, PROJECTS simply doesn't render this block.
 * HOW TO CHANGE: square size/gap → CELL / GAP / RADIUS; colors → LEVEL_FILL.
 */
import type { Contributions } from "@/lib/github";

const CELL = 11;
const GAP = 3;

/* Fill per activity level (0 = none … 4 = most). Accent mixed with transparency. */
const LEVEL_FILL = [
  "var(--surface-2)",
  "color-mix(in srgb, var(--accent) 28%, transparent)",
  "color-mix(in srgb, var(--accent) 50%, transparent)",
  "color-mix(in srgb, var(--accent) 75%, transparent)",
  "var(--accent)",
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Corner radius of each day square. */
const RADIUS = 2;

/**
 * SVG path commands for one CELL×CELL square with rounded corners.
 * @param x - left edge
 * @param y - top edge
 */
function roundedSquare(x: number, y: number): string {
  const r = RADIUS;
  const s = CELL - 2 * r;
  return `M${x + r} ${y}h${s}a${r} ${r} 0 0 1 ${r} ${r}v${s}a${r} ${r} 0 0 1 -${r} ${r}h-${s}a${r} ${r} 0 0 1 -${r} -${r}v-${s}a${r} ${r} 0 0 1 ${r} -${r}z`;
}

/** ContributionGraph */
export function ContributionGraph({ data }: { data: Contributions }) {
  /* Group days into week columns (Sunday-first, like GitHub). */
  const weeks: (typeof data.days)[] = [];
  const firstDay = data.days[0] ? new Date(`${data.days[0].date}T00:00:00Z`).getUTCDay() : 0;
  let week: typeof data.days = [];
  data.days.forEach((day, i) => {
    week.push(day);
    if ((i + firstDay) % 7 === 6) {
      weeks.push(week);
      week = [];
    }
  });
  if (week.length) weeks.push(week);

  /* Month labels: where a new month starts in the first row of a column. */
  const monthLabels: { x: number; label: string }[] = [];
  let lastMonth = -1;
  weeks.forEach((w, col) => {
    const first = w[0];
    if (!first) return;
    const month = new Date(`${first.date}T00:00:00Z`).getUTCMonth();
    if (month !== lastMonth && col < weeks.length - 1) {
      monthLabels.push({ x: col * (CELL + GAP), label: MONTHS[month] ?? "" });
      lastMonth = month;
    }
  });

  const width = weeks.length * (CELL + GAP);
  const height = 7 * (CELL + GAP) + 18;

  /* Build one SVG path per activity level: each day adds a small rounded square. */
  const levelPaths: string[] = LEVEL_FILL.map(() => "");
  weeks.forEach((w, col) => {
    w.forEach((day) => {
      const row = new Date(`${day.date}T00:00:00Z`).getUTCDay();
      const level = day.level >= 0 && day.level < LEVEL_FILL.length ? day.level : 0;
      levelPaths[level] += roundedSquare(col * (CELL + GAP), 18 + row * (CELL + GAP));
    });
  });

  return (
    <figure className="border-line bg-surface/60 rounded-card mt-16 border p-6 backdrop-blur-sm sm:p-8" data-reveal>
      <figcaption className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <span className="font-serif text-2xl">
          <span className="text-accent-ink">{data.total}</span> contributions in the last year
        </span>
        {/* Legend */}
        <span className="label-mono text-fg-secondary flex items-center gap-1.5 text-[10px]" aria-hidden="true">
          Less
          {LEVEL_FILL.map((fill, i) => (
            <span key={i} className="inline-block size-[11px] rounded-[2px]" style={{ background: fill }} />
          ))}
          More
        </span>
      </figcaption>

      {/* Scrolls sideways on small screens; most recent weeks on the right.
          tabIndex + role/label: keyboard users can focus it and scroll with ← → */}
      <div className="overflow-x-auto pb-2" data-lenis-prevent tabIndex={0} role="region" aria-label="GitHub contributions (scrollable)">
        {/* Scales to the card's full width on desktop (h-auto keeps the
            squares square); never narrower than its natural size, so on
            phones it scrolls instead of shrinking into dots. */}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`GitHub contribution heatmap: ${data.total} contributions in the last year`}
          className="block h-auto w-full"
          style={{ minWidth: width }}
        >
          {/* Month labels */}
          {monthLabels.map((m) => (
            <text key={`${m.label}-${m.x}`} x={m.x} y={10} fontSize="10" fontFamily="var(--font-mono)" fill="var(--fg-secondary)">
              {m.label}
            </text>
          ))}
          {/* Day squares — ONE <path> per color level (5 elements instead of
              ~730), which keeps the page light and fast. */}
          {levelPaths.map((d, level) =>
            d ? <path key={level} d={d} fill={LEVEL_FILL[level] ?? LEVEL_FILL[0]} /> : null,
          )}
        </svg>
      </div>
    </figure>
  );
}
