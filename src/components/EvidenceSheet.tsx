import { useEffect, useRef } from 'react'
import { LABELS, percent } from '../lib/labels'
import type { Claim } from '../lib/types'
import EvidencePanel from './EvidencePanel'
import LabelBadge from './LabelBadge'

type Props = {
  claims: Claim[]
  selected: Claim
  open: boolean
  onOpen: () => void
  onClose: () => void
  onSelect: (index: number) => void
}

/** Mobile: a peek bar at the bottom that opens the evidence as a sheet with Previous / Next claim. */
export default function EvidenceSheet({ claims, selected, open, onOpen, onClose, onSelect }: Props) {
  const closeButton = useRef<HTMLButtonElement>(null)
  const position = claims.findIndex((c) => c.index === selected.index)

  useEffect(() => {
    if (!open) return
    closeButton.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) {
    return (
      <button
        type="button"
        onClick={onOpen}
        className="fixed inset-x-0 bottom-0 z-10 flex min-h-14 items-center gap-2.5 rounded-t-[14px] border-0 border-t border-line bg-surface px-4 pb-6 pt-3 text-left text-sm shadow-[0_-6px_20px_rgba(17,24,39,0.08)]"
      >
        <LabelBadge label={selected.label} />
        <span className="flex-1">
          Claim {selected.index + 1} · <span className="font-mono">{percent(selected.confidence)}%</span>
        </span>
        <span className="font-semibold text-link">View evidence</span>
      </button>
    )
  }

  return (
    <>
      <div aria-hidden="true" className="fixed inset-0 z-20 bg-[rgba(17,24,39,0.45)]" onClick={onClose} />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`Evidence for claim ${selected.index + 1}, ${LABELS[selected.label].name}`}
        className="fixed inset-x-0 bottom-0 z-30 flex max-h-[85vh] flex-col overflow-hidden rounded-t-2xl bg-surface"
      >
        <div className="flex justify-end px-2 pt-2">
          <button ref={closeButton} type="button" aria-label="Close evidence" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded-btn border-0 bg-transparent text-ink">
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-auto">
          <EvidencePanel claim={selected} total={claims.length} />
        </div>
        <div className="flex gap-2 border-t border-line px-4 pb-5 pt-2.5">
          <button type="button" className="btn btn-secondary flex-1" disabled={position <= 0} onClick={() => onSelect(claims[position - 1].index)}>
            ‹ Previous
          </button>
          <button type="button" className="btn btn-primary flex-1" disabled={position >= claims.length - 1} onClick={() => onSelect(claims[position + 1].index)}>
            Next claim ›
          </button>
        </div>
      </section>
    </>
  )
}
