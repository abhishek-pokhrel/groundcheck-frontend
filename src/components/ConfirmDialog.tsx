import { useEffect, useRef } from 'react'
import ErrorBanner from './ErrorBanner'

type Props = {
  title: string
  body: string
  confirmLabel: string
  pending?: boolean
  error?: string | null
  onConfirm: () => void
  onCancel: () => void
}

/** Modal confirm. Focus starts on Cancel (the safe choice); Escape cancels. */
export default function ConfirmDialog({ title, body, confirmLabel, pending, error, onConfirm, onCancel }: Props) {
  const cancel = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    cancel.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !pending && onCancel()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onCancel, pending])

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[rgba(17,24,39,0.45)] p-4">
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body" className="flex w-full max-w-md flex-col gap-3 rounded-card bg-surface p-6">
        <h2 id="confirm-title" className="m-0 text-lg font-semibold">
          {title}
        </h2>
        <p id="confirm-body" className="m-0 text-sm leading-normal text-text">
          {body}
        </p>
        <ErrorBanner message={error ?? null} />
        <div className="mt-2 flex justify-end gap-2">
          <button ref={cancel} type="button" className="btn btn-secondary" disabled={pending} onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn border-contradicted bg-contradicted text-white" disabled={pending} onClick={onConfirm}>
            {pending ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
