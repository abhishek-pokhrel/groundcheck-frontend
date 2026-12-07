import { ApiError } from '../lib/api'
import { documentMeta } from '../lib/format'
import { useDocuments } from '../lib/queries'
import DocumentUploader from './DocumentUploader'
import ErrorBanner from './ErrorBanner'
import { ListSkeleton } from './Skeleton'

type Props = {
  value: string | null
  onChange: (id: string) => void
  disabled?: boolean
}

/** Choose from the library, or upload a new document inline (and select it). */
export default function DocumentPicker({ value, onChange, disabled }: Props) {
  const docs = useDocuments()

  if (docs.isPending) return <ListSkeleton label="Loading your documents…" rows={2} />
  if (docs.isError) {
    return (
      <div className="flex flex-col gap-3">
        <ErrorBanner message={docs.error instanceof ApiError ? docs.error.message : 'We could not load your documents.'} />
        <button type="button" className="btn btn-secondary self-start" onClick={() => void docs.refetch()}>
          Try again
        </button>
      </div>
    )
  }

  const items = docs.data.items
  if (items.length === 0) {
    return <DocumentUploader onUploaded={(doc) => onChange(doc.id)} disabled={disabled} />
  }

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" disabled={disabled}>
        <legend className="mb-2 text-[13px] font-semibold text-text">From your library</legend>
        {items.map((doc) => {
          const selected = doc.id === value
          return (
            <label
              key={doc.id}
              className={`flex cursor-pointer items-center gap-3 rounded-btn border px-3.5 py-3 text-sm focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-link ${
                selected ? 'border-ink bg-hover shadow-[inset_0_0_0_1px_var(--color-ink)]' : 'border-line'
              }`}
            >
              <input
                type="radio"
                name="document"
                value={doc.id}
                checked={selected}
                onChange={() => onChange(doc.id)}
                className="m-0 h-[18px] w-[18px] accent-ink"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{doc.name}</span>
                <span className="font-mono text-xs text-muted">{documentMeta(doc)}</span>
              </span>
            </label>
          )
        })}
      </fieldset>
      <DocumentUploader variant="link" onUploaded={(doc) => onChange(doc.id)} disabled={disabled} />
    </div>
  )
}
