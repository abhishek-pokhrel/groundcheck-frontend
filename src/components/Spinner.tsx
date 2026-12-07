export default function Spinner({ label }: { label?: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-muted">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="animate-spin">
        <circle cx="8" cy="8" r="6" stroke="#9ca3af" strokeWidth="2" />
        <path d="M8 2a6 6 0 0 1 6 6" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {label ?? <span className="sr-only">Loading…</span>}
    </span>
  )
}
