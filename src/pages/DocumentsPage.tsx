import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import DocumentUploader from '../components/DocumentUploader'
import ErrorBanner from '../components/ErrorBanner'
import { ListSkeleton } from '../components/Skeleton'
import { ApiError } from '../lib/api'
import { formatDate } from '../lib/format'
import { useDeleteDocument, useDocuments, useRenameDocument } from '../lib/queries'
import type { DocumentSummary } from '../lib/types'

const msg = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Please try again.')

function RenameForm({ doc, onDone }: { doc: DocumentSummary; onDone: () => void }) {
  const rename = useRenameDocument()
  const [name, setName] = useState(doc.name)
  const [error, setError] = useState<string | null>(null)

  function submit(e: FormEvent) {
    e.preventDefault()
    const next = name.trim()
    if (!next) return setError('Please enter a name.')
    if (next === doc.name) return onDone()
    setError(null)
    rename.mutate({ id: doc.id, name: next }, { onSuccess: onDone, onError: (err) => setError(msg(err)) })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <label htmlFor={`rename-${doc.id}`} className="sr-only">
          Document name
        </label>
        <input
          id={`rename-${doc.id}`}
          className="field"
          value={name}
          maxLength={200}
          autoFocus
          disabled={rename.isPending}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onDone()}
        />
        <button type="submit" className="btn btn-primary" disabled={rename.isPending}>
          Save
        </button>
        <button type="button" className="btn btn-secondary" disabled={rename.isPending} onClick={onDone}>
          Cancel
        </button>
      </div>
      <ErrorBanner message={error} />
    </form>
  )
}

export default function DocumentsPage() {
  const navigate = useNavigate()
  const docs = useDocuments()
  const remove = useDeleteDocument()
  const [renaming, setRenaming] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<DocumentSummary | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const items = docs.data?.items ?? []

  function confirmDelete() {
    if (!deleting) return
    setDeleteError(null)
    remove.mutate(deleting.id, {
      onSuccess: () => setDeleting(null),
      onError: (e) => setDeleteError(msg(e)),
    })
  }

  return (
    <>
      <header className="flex flex-col gap-1.5 border-b border-line bg-surface px-4 py-6 md:px-8">
        <h1 className="m-0 text-[22px] font-semibold">Library</h1>
        <p className="m-0 text-sm text-muted">Documents you can check answers against.</p>
      </header>

      <main className="flex max-w-[1200px] flex-col gap-5 px-4 pb-12 pt-6 md:px-8">
        {docs.isPending && <ListSkeleton label="Loading your documents…" />}
        {docs.isError && (
          <div className="flex flex-col gap-3">
            <ErrorBanner message={msg(docs.error)} />
            <button type="button" className="btn btn-secondary self-start" onClick={() => void docs.refetch()}>
              Try again
            </button>
          </div>
        )}

        {docs.isSuccess && items.length === 0 && (
          <>
            <p className="m-0 text-sm text-text">No documents yet. Upload a PDF or .txt to get started.</p>
            <DocumentUploader onUploaded={(doc) => navigate(`/documents/${doc.id}`)} />
          </>
        )}

        {docs.isSuccess && items.length > 0 && (
          <>
            <div className="rounded-card border-[1.5px] border-dashed border-field bg-surface px-5 py-3">
              <DocumentUploader variant="link" onUploaded={() => {}} />
            </div>
            <div className="overflow-x-auto rounded-card border border-line bg-surface">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-hover text-xs font-medium text-muted">
                    <th scope="col" className="px-4 py-2.5">Name</th>
                    <th scope="col" className="w-20 px-4 py-2.5">Type</th>
                    <th scope="col" className="w-20 px-4 py-2.5">Pages</th>
                    <th scope="col" className="w-40 px-4 py-2.5">Added</th>
                    <th scope="col" className="w-48 px-4 py-2.5 text-right">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((doc) => (
                    <tr key={doc.id} className="border-t border-line">
                      <td className="px-4 py-3">
                        {renaming === doc.id ? (
                          <RenameForm doc={doc} onDone={() => setRenaming(null)} />
                        ) : (
                          <Link to={`/documents/${doc.id}`} className="font-medium text-ink no-underline hover:underline">
                            {doc.name}
                          </Link>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{doc.source_type.toUpperCase()}</td>
                      <td className="px-4 py-3 font-mono text-xs">{doc.page_count ?? '—'}</td>
                      <td className="px-4 py-3 text-muted">{formatDate(doc.created_at)}</td>
                      <td className="px-4 py-3 text-right">
                        {renaming !== doc.id && (
                          <span className="inline-flex gap-1">
                            <button type="button" className="btn btn-secondary" aria-label={`Rename ${doc.name}`} onClick={() => setRenaming(doc.id)}>
                              Rename
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              aria-label={`Delete ${doc.name}`}
                              onClick={() => {
                                setDeleteError(null)
                                setDeleting(doc)
                              }}
                            >
                              Delete
                            </button>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      {deleting && (
        <ConfirmDialog
          title={`Delete “${deleting.name}”?`}
          body="This removes the document from your library. Past checks stay in your history."
          confirmLabel="Delete document"
          pending={remove.isPending}
          error={deleteError}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  )
}
