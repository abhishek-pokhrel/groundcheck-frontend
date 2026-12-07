import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ClaimHighlighter from '../components/ClaimHighlighter'
import ClaimList from '../components/ClaimList'
import ErrorBanner from '../components/ErrorBanner'
import EvidencePanel from '../components/EvidencePanel'
import EvidenceSheet from '../components/EvidenceSheet'
import GroundedScore from '../components/GroundedScore'
import { PageSkeleton } from '../components/Skeleton'
import { ApiError } from '../lib/api'
import { defaultClaim } from '../lib/claims'
import { useCheck } from '../lib/queries'
import type { CheckResult } from '../lib/types'
import { useIsDesktop } from '../lib/useIsDesktop'

function ResultView({ result }: { result: CheckResult }) {
  const navigate = useNavigate()
  const desktop = useIsDesktop()
  const [picked, setPicked] = useState<number | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const selectedIndex = picked ?? defaultClaim(result)
  const selected = result.claims.find((c) => c.index === selectedIndex) ?? null
  const title = result.question?.trim() || 'Check result'

  function select(index: number) {
    setPicked(index)
    if (!desktop) setSheetOpen(true)
  }

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-4 py-5 md:px-8">
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="m-0 text-[13px] text-muted">
            <Link to="/history">History</Link> <span aria-hidden="true">/</span> Check result
          </p>
          <h1 className="m-0 text-xl font-semibold">{title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-btn border border-line bg-page px-2.5 py-2 text-[13px] text-text">
            {result.document_id ? (
              <Link to={`/documents/${result.document_id}`}>{result.document_name}</Link>
            ) : (
              result.document_name
            )}
          </span>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/checks/new')}>
            New check
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-start gap-6 px-4 pb-24 pt-6 md:px-8 md:pb-12">
        <section aria-label="Result" className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
          <GroundedScore result={result} />
          <p className="m-0 text-xs text-muted">
            Checks work best on statements and facts. Instructions and opinions are harder to verify, so read the evidence yourself before relying on a label.
          </p>

          <article aria-label="AI answer with claims highlighted" className="rounded-card border border-line bg-surface px-5 py-6 md:px-7">
            <div className="mb-3.5 flex items-baseline justify-between gap-3">
              <h2 className="m-0 text-[13px] font-semibold text-text">AI answer</h2>
              <span className="text-xs text-muted">
                {result.claims.length} {result.claims.length === 1 ? 'claim' : 'claims'} detected
              </span>
            </div>
            {result.claims.length === 0 && (
              <p className="mb-3 text-sm text-muted">We couldn’t find any checkable claims in this answer.</p>
            )}
            <ClaimHighlighter answer={result.answer} claims={result.claims} selected={selectedIndex} onSelect={select} />
          </article>

          <ClaimList claims={result.claims} selected={selectedIndex} onSelect={select} />
        </section>

        {selected && desktop && (
          <aside
            id="evidence"
            aria-label="Evidence for selected claim"
            className="flex max-w-[460px] min-w-0 flex-[1_1_380px] flex-col rounded-card border border-line bg-surface"
          >
            <EvidencePanel claim={selected} total={result.claims.length} />
          </aside>
        )}
      </div>

      {selected && !desktop && (
        <EvidenceSheet
          claims={result.claims}
          selected={selected}
          open={sheetOpen}
          onOpen={() => setSheetOpen(true)}
          onClose={() => setSheetOpen(false)}
          onSelect={setPicked}
        />
      )}
    </>
  )
}

export default function CheckResultPage() {
  const { id } = useParams()
  const check = useCheck(id)

  if (check.isPending) {
    return <PageSkeleton label="Loading result…" />
  }
  if (check.isError) {
    const notFound = check.error instanceof ApiError && check.error.code === 'not_found'
    return (
      <main className="flex max-w-xl flex-col gap-4 px-8 py-10">
        <h1 className="m-0 text-[22px] font-semibold">{notFound ? 'Check not found' : 'Couldn’t load this check'}</h1>
        <ErrorBanner message={check.error instanceof ApiError ? check.error.message : 'Something went wrong. Please try again.'} />
        <div className="flex gap-2">
          {!notFound && (
            <button type="button" className="btn btn-secondary" onClick={() => void check.refetch()}>
              Try again
            </button>
          )}
          <Link to="/history" className="btn btn-secondary no-underline">
            Back to history
          </Link>
        </div>
      </main>
    )
  }
  return <ResultView key={check.data.id} result={check.data} />
}
