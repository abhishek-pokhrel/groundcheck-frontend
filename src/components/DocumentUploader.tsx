import { useRef, useState, type DragEvent } from 'react'
import { ApiError } from '../lib/api'
import { validateFile } from '../lib/files'
import { useUploadDocument } from '../lib/queries'
import type { Document } from '../lib/types'
import ErrorBanner from './ErrorBanner'
import Spinner from './Spinner'

type Props = {
  onUploaded: (doc: Document) => void
  /** "dropzone": big drag-and-drop area (empty library). "link": small "+ Upload a new document". */
  variant?: 'dropzone' | 'link'
  disabled?: boolean
}

export default function DocumentUploader({ onUploaded, variant = 'dropzone', disabled }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const upload = useUploadDocument()
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  function handle(file: File | undefined) {
    if (!file) return
    const problem = validateFile(file)
    if (problem) return setError(problem)
    setError(null)
    upload.mutate(
      { file },
      {
        onSuccess: onUploaded,
        onError: (e) => setError(e instanceof ApiError ? e.message : 'The upload failed. Please try again.'),
      },
    )
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    if (!disabled && !upload.isPending) handle(e.dataTransfer.files[0])
  }

  const busy = upload.isPending
  const picker = (
    <input
      ref={input}
      type="file"
      accept=".pdf,.txt,application/pdf,text/plain"
      className="sr-only"
      aria-label="Choose a PDF or .txt file"
      tabIndex={-1}
      disabled={disabled || busy}
      onChange={(e) => {
        handle(e.target.files?.[0])
        e.target.value = '' // allow choosing the same file again
      }}
    />
  )

  if (variant === 'link') {
    return (
      <div className="flex flex-col gap-2">
        {picker}
        <button
          type="button"
          className="btn -ml-1 self-start border-0 bg-transparent px-1 text-link"
          disabled={disabled || busy}
          onClick={() => input.current?.click()}
        >
          {busy ? <Spinner label="Uploading…" /> : '+ Upload a new document'}
        </button>
        <ErrorBanner message={error} />
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-3">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-1 flex-col items-center justify-center gap-2.5 rounded-card border-[1.5px] border-dashed px-5 py-8 text-center ${
          dragging ? 'border-ink bg-hover' : 'border-field'
        }`}
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 15V4m0 0L8 8m4-4l4 4" stroke="#374151" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 15v4h16v-4" stroke="#374151" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="text-[15px] font-medium">Your library is empty. Upload a document to start.</p>
        <p className="text-[13px] text-muted">PDF or .txt · up to 20 pages · drag it here or</p>
        {picker}
        <button type="button" className="btn btn-secondary" disabled={disabled || busy} onClick={() => input.current?.click()}>
          {busy ? <Spinner label="Uploading…" /> : 'Choose file'}
        </button>
      </div>
      <ErrorBanner message={error} />
    </div>
  )
}
