import { useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import DocumentPicker from '../components/DocumentPicker'
import ErrorBanner from '../components/ErrorBanner'
import CheckProgress from '../components/CheckProgress'
import { ApiError } from '../lib/api'
import { countWords } from '../lib/format'
import { useCreateCheck, useDocuments } from '../lib/queries'

const MAX_WORDS = 600

function StepTitle({ n, id, children }: { n: number; id: string; children: string }) {
  return (
    <h2 id={id} className="m-0 flex items-center gap-2.5 text-base font-semibold">
      <span className="inline-flex h-[26px] w-[26px] flex-none items-center justify-center rounded-full bg-ink font-mono text-[13px] font-semibold text-white">
        {n}
      </span>
      {children}
    </h2>
  )
}

const card = 'flex min-w-0 flex-col gap-4 rounded-card border border-line bg-surface px-6 py-5.5'

export default function NewCheckPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const docs = useDocuments()
  const create = useCreateCheck()
  const abort = useRef<AbortController | null>(null)

  const [pickedId, setPickedId] = useState<string | null>(null)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState<string | null>(null)

  const items = docs.data?.items ?? []
  const wanted = pickedId ?? params.get('document')
  // Use the picked / linked document if it exists, otherwise default to the newest one.
  const documentId = items.find((d) => d.id === wanted)?.id ?? items[0]?.id ?? null

  const words = countWords(answer)
  const tooLong = words > MAX_WORDS
  const pending = create.isPending
  const firstTime = docs.isSuccess && items.length === 0
  const ready = documentId !== null && words > 0 && !tooLong

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!ready || pending) return
    setError(null)
    abort.current = new AbortController()
    create.mutate(
      {
        body: {
          document_id: documentId,
          answer,
          ...(question.trim() ? { question: question.trim() } : {}),
        },
        signal: abort.current.signal,
      },
      {
        onSuccess: (result) => navigate(`/checks/${result.id}`),
        onError: (e) => {
          if (e instanceof ApiError && e.code === 'aborted') return
          setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.')
        },
      },
    )
  }

  return (
    <>
      <header className="flex flex-col gap-1.5 border-b border-line bg-surface px-8 py-6">
        <h1 className="m-0 text-[22px] font-semibold">New check</h1>
        <p className="m-0 text-sm text-muted">See which parts of an AI answer are backed by your document.</p>
      </header>

      <main className="flex max-w-[1180px] flex-col gap-5 px-8 pb-12 pt-6">
        {firstTime && (
          <ol className="m-0 grid list-none grid-cols-1 gap-px overflow-hidden rounded-card border border-line bg-line p-0 md:grid-cols-3">
            {[
              ['You add a document', 'The policy or guide the answer should come from.'],
              ["You paste the AI's answer", 'Straight from your assistant, as it was written.'],
              ['We check every claim', 'Each sentence is marked supported, contradicted or not found.'],
            ].map(([title, text]) => (
              <li key={title} className="bg-surface px-[18px] py-4 text-[13px] leading-normal text-text">
                <strong className="mb-1 block text-sm text-ink">{title}</strong>
                {text}
              </li>
            ))}
          </ol>
        )}

        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <div className="flex flex-wrap items-stretch gap-5">
            <section aria-labelledby="s1" className={`${card} flex-[1_1_380px]`}>
              <StepTitle n={1} id="s1">
                Choose document
              </StepTitle>
              <DocumentPicker value={documentId} onChange={setPickedId} disabled={pending} />
            </section>

            <section aria-labelledby="s2" className={`${card} flex-[1.3_1_440px]`}>
              <StepTitle n={2} id="s2">
                Paste the AI’s answer
              </StepTitle>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="question" className="text-[13px] font-semibold text-text">
                  Question you asked <span className="font-normal text-muted">(optional)</span>
                </label>
                <input
                  id="question"
                  className="field"
                  type="text"
                  maxLength={1000}
                  placeholder="e.g. How many vacation days can I carry over?"
                  value={question}
                  disabled={pending}
                  onChange={(e) => setQuestion(e.target.value)}
                />
              </div>
              <div className="flex flex-1 flex-col gap-1.5">
                <label htmlFor="answer" className="text-[13px] font-semibold text-text">
                  AI answer
                </label>
                <textarea
                  id="answer"
                  className="field min-h-[168px] flex-1 resize-y"
                  rows={7}
                  placeholder="Paste the answer exactly as the assistant wrote it."
                  value={answer}
                  disabled={pending}
                  aria-describedby="word-count"
                  aria-invalid={tooLong}
                  onChange={(e) => setAnswer(e.target.value)}
                />
                <span
                  id="word-count"
                  className={`self-end font-mono text-xs ${tooLong ? 'font-semibold text-contradicted' : 'text-muted'}`}
                >
                  {words} / {MAX_WORDS} words{tooLong ? ' · too long, please shorten it' : ''}
                </span>
              </div>
            </section>
          </div>

          <section aria-labelledby="s3" className={`${card} gap-4 py-4.5`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <StepTitle n={3} id="s3">
                Check
              </StepTitle>
              {pending ? (
                <div className="flex items-center gap-2.5">
                  <button type="button" className="btn btn-secondary" onClick={() => abort.current?.abort()}>
                    Cancel
                  </button>
                  <button type="submit" className="btn border-text bg-text text-white" disabled aria-busy="true">
                    Checking…
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3.5">
                  <span id="check-hint" className="text-[13px] text-muted">
                    {ready ? 'Usually takes 10–20 seconds.' : 'Choose a document and paste an answer to continue.'}
                  </span>
                  <button type="submit" className="btn btn-primary" disabled={!ready} aria-describedby="check-hint">
                    Check answer
                  </button>
                </div>
              )}
            </div>

            {pending && <CheckProgress />}
            <ErrorBanner message={error} />
          </section>
        </form>
      </main>
    </>
  )
}
