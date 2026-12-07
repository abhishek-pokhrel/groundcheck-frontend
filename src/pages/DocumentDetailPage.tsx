import { Link, useParams } from 'react-router-dom'
import ErrorBanner from '../components/ErrorBanner'
import { PageSkeleton } from '../components/Skeleton'
import { ApiError } from '../lib/api'
import { documentMeta } from '../lib/format'
import { useDocument } from '../lib/queries'

export default function DocumentDetailPage() {
  const { id } = useParams()
  const doc = useDocument(id)

  if (doc.isPending) {
    return <PageSkeleton label="Loading document…" />
  }
  if (doc.isError) {
    const notFound = doc.error instanceof ApiError && doc.error.code === 'not_found'
    return (
      <main className="flex max-w-xl flex-col gap-4 px-8 py-10">
        <h1 className="m-0 text-[22px] font-semibold">{notFound ? 'Document not found' : 'Couldn’t load this document'}</h1>
        <ErrorBanner message={doc.error instanceof ApiError ? doc.error.message : 'Something went wrong. Please try again.'} />
        <div className="flex gap-2">
          {!notFound && (
            <button type="button" className="btn btn-secondary" onClick={() => void doc.refetch()}>
              Try again
            </button>
          )}
          <Link to="/documents" className="btn btn-secondary no-underline">
            Back to library
          </Link>
        </div>
      </main>
    )
  }

  const d = doc.data
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-4 py-5 md:px-8">
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="m-0 text-[13px] text-muted">
            <Link to="/documents">Library</Link> <span aria-hidden="true">/</span> Document
          </p>
          <h1 className="m-0 break-words text-xl font-semibold">{d.name}</h1>
          <p className="m-0 font-mono text-xs text-muted">{documentMeta(d)}</p>
        </div>
        <Link to={`/checks/new?document=${d.id}`} className="btn btn-primary no-underline">
          Check an answer against this
        </Link>
      </header>
      <main className="max-w-[900px] px-4 py-6 md:px-8">
        <article aria-label="Document text" className="rounded-card border border-line bg-surface px-5 py-6 md:px-7">
          <pre className="m-0 whitespace-pre-wrap break-words font-sans text-[15px] leading-[1.7] text-ink">{d.content}</pre>
        </article>
      </main>
    </>
  )
}
