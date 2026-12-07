import { percent } from '../lib/labels'
import type { Claim } from '../lib/types'
import LabelBadge from './LabelBadge'

type Props = { claims: Claim[]; selected: number | null; onSelect: (index: number) => void }

/** The table under the answer: one row per claim, same selection as the highlighted text. */
export default function ClaimList({ claims, selected, onSelect }: Props) {
  if (claims.length === 0) return null
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="grid grid-cols-[40px_minmax(0,1fr)_132px_64px] gap-3 bg-hover px-4 py-2.5 text-xs font-medium text-muted">
        <span>#</span>
        <span>Claim</span>
        <span>Label</span>
        <span className="text-right">Conf.</span>
      </div>
      {claims.map((c) => (
        <button
          key={c.index}
          type="button"
          aria-pressed={selected === c.index}
          onClick={() => onSelect(c.index)}
          className={`claim-row ${selected === c.index ? 'is-selected' : ''}`}
        >
          <span className="font-mono text-[13px] text-muted">{c.index + 1}</span>
          <span className="truncate">{c.text}</span>
          <span>
            <LabelBadge label={c.label} />
          </span>
          <span className="text-right font-mono text-[13px]">{percent(c.confidence)}%</span>
        </button>
      ))}
    </div>
  )
}
