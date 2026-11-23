/**
 * PROJECTS — LOADING SKELETON.
 * Placeholder cards with the same shape as ProjectCard, shown while GitHub
 * data is loading (only on a cold server; normally the data is pre-built).
 */
export function ProjectsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading projects">
      <div className="mb-10 flex gap-2">
        {[64, 88, 72, 110].map((w) => (
          <div key={w} className="bg-surface-2 h-9 animate-pulse rounded-full" style={{ width: w }} />
        ))}
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i} className="border-line rounded-card overflow-hidden border">
            <div className="bg-surface-2 aspect-[2/1] animate-pulse" />
            <div className="flex flex-col gap-3 p-6">
              <div className="bg-surface-2 h-3 w-20 animate-pulse rounded" />
              <div className="bg-surface-2 h-6 w-2/3 animate-pulse rounded" />
              <div className="bg-surface-2 h-3 w-full animate-pulse rounded" />
              <div className="bg-surface-2 h-3 w-4/5 animate-pulse rounded" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
