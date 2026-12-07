import { useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorBanner from '../components/ErrorBanner'
import { ListSkeleton } from '../components/Skeleton'
import { ApiError } from '../lib/api'
import { formatDateTime } from '../lib/format'
import { LABELS } from '../lib/labels'
import { useChecks, useDeleteCheck } from '../lib/queries'
import type { CheckSummary, Label } from '../lib/types'

const PAGE_SIZE = 20
const order: Label[] = ['supported', 'contradicted', 'not_found']
const msg = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Please try again.')

export default function HistoryPage() {
  const [offset, setOffset] = useState(0)
  const checks = useChecks(PAGE_SIZE, offset)
  const remove = useDeleteCheck()
  const [deleting, setDeleting] = useState<CheckSummary | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const items = checks.data?.items ?? []
  const total = checks.data?.total ?? 0
  const last = Math.min(offset + PAGE_SIZE, total)

  // Deleting the last row of a page would leave an empty page: step back.
  const stepBackIfEmpty = () => {
    if (items.length === 1 && offset > 0) setOffset(offset - PAGE_SIZE)
  }

  function confirmDelete() {
    if (!deleting) return
    setDeleteError(null)
    remove.mutate(deleting.id, {
      onSuccess: () => {
        stepBackIfEmpty()
        setDeleting(null)
      },
      onError: (e) => setDeleteError(msg(e)),
    })
  }

  return (
    <>
      <header className="flex flex-col gap-1.5 border-b border-line bg-surface px-4 py-6 md:px-8">
        <h1 className="m-0 text-[22px] font-semibold">History</h1>
        <p className="m-0 text-sm text-muted">Every check you have run, newest first.</p>
      </header>

      <main className="flex max-w-[1200px] flex-col gap-5 px-4 pb-12 pt-6 md:px-8">
        {checks.isPending && <ListSkeleton label="Loading your checks…" />}
        {checks.isError && (
          <div className="flex flex-col gap-3">
            <ErrorBanner message={msg(checks.error)} />
            <button type="button" className="btn btn-secondary self-start" onClick={() => void checks.refetch()}>
              Try again
            </button>
          </div>
        )}

        {checks.isSuccess && total === 0 && (
          <div className="flex flex-col items-start gap-3 rounded-card border border-line bg-surface p-6">
            <p className="m-0 text-sm text-text">No checks yet. Run your first check and it will show up here.</p>
            <Link to="/checks/new" className="btn btn-primary no-underline">
              New check
            </Link>
          </div>
        )}

        {checks.isSuccess && total > 0 && (
          <>
            <div className="overflow-x-auto rounded-card border border-line bg-surface">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-hover text-xs font-medium text-muted">
                    <th scope="col" className="px-4 py-2.5">Document</th>
                    <th scope="col" className="px-4 py-2.5">Answer</th>
                    <th scope="col" className="px-4 py-2.5">Grounded</th>
                    <th scope="col" className="px-4 py-2.5">Date</th>
                    <th scope="col" className="px-4 py-2.5"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c.id} className="border-t border-line">
                      <td className="max-w-[220px] truncate px-4 py-3 text-[13px] text-text">{c.document_name}</td>
                      <td className="px-4 py-3">
                        <Link to={`/checks/${c.id}`} className="block max-w-[420px] truncate text-ink no-underline hover:underline">
                          {c.question?.trim() || c.answer_preview}
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="inline-block w-11 font-mono font-semibold">{Math.round(c.grounded_score)}%</span>
                        <span className="inline-flex gap-2.5 font-mono text-xs font-semibold">
                          {order.map((l) => (
                            <span key={l} className={`inline-flex items-center gap-1 ${LABELS[l].text}`} title={LABELS[l].name}>
                              {LABELS[l].icon(12)}
                              <span className="sr-only">{LABELS[l].name}</span>
                              {c.counts[l]}
                            </span>
                          ))}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[13px] text-text">{formatDateTime(c.created_at)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          aria-label={`Delete check from ${formatDateTime(c.created_at)}`}
                          onClick={() => {
                            setDeleteError(null)
                            setDeleting(c)
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <nav aria-label="Pagination" className="flex items-center justify-between gap-3 text-sm text-muted">
              <span>
                Showing <span className="font-mono">{offset + 1}–{last}</span> of <span className="font-mono">{total}</span>
              </span>
              <span className="flex gap-2">
                <button type="button" className="btn btn-secondary" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>
                  Previous
                </button>
                <button type="button" className="btn btn-secondary" disabled={offset + PAGE_SIZE >= total} onClick={() => setOffset(offset + PAGE_SIZE)}>
                  Next
                </button>
              </span>
            </nav>
          </>
        )}
      </main>

      {deleting && (
        <ConfirmDialog
          title="Delete this check?"
          body="The result and its evidence will be removed from your history. Your documents are not affected."
          confirmLabel="Delete check"
          pending={remove.isPending}
          error={deleteError}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  )
}
