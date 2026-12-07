/** Grey placeholder blocks shown while data loads, so the page keeps its shape instead of jumping. */
export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-btn bg-line motion-reduce:animate-none ${className}`} />
}

/** A card with `rows` placeholder lines. `label` is read out by screen readers. */
export function ListSkeleton({ label, rows = 4 }: { label: string; rows?: number }) {
  return (
    <div role="status" className="overflow-hidden rounded-card border border-line bg-surface">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} aria-hidden="true" className="flex items-center gap-4 border-b border-line px-4 py-4 last:border-b-0">
          <SkeletonBlock className="h-4 w-1/3" />
          <SkeletonBlock className="h-4 flex-1" />
          <SkeletonBlock className="hidden h-4 w-16 md:block" />
        </div>
      ))}
    </div>
  )
}

/** Placeholder for the result and document pages: a score strip and a text card. */
export function PageSkeleton({ label }: { label: string }) {
  return (
    <main role="status" className="flex max-w-[1200px] flex-col gap-5 px-4 py-8 md:px-8">
      <span className="sr-only">{label}</span>
      <SkeletonBlock className="h-7 w-56" />
      <SkeletonBlock className="h-24 w-full" />
      <SkeletonBlock className="h-56 w-full" />
    </main>
  )
}
