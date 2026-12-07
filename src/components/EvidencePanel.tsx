import { LABELS, percent } from '../lib/labels'
import type { Claim, Evidence } from '../lib/types'
import LabelBadge from './LabelBadge'

function Bar({ kind, label, value }: { kind: 'e' | 'n' | 'c'; label: string; value: number }) {
  const pct = percent(value)
  return (
    <>
      <dt>{label}</dt>
      <dd className="m-0">
        <progress className={`bar bar-${kind}`} max={100} value={pct} aria-label={`${label} ${pct}%`} />
      </dd>
      <dd className="m-0 text-right font-mono">{pct}%</dd>
    </>
  )
}

/** Rank of the passage that decided a supported / contradicted label, or null (not found). */
function decidingRank(claim: Claim): number | null {
  if (claim.label === 'not_found' || claim.evidence.length === 0) return null
  const score = (e: Evidence) => (claim.label === 'supported' ? e.nli.entailment : e.nli.contradiction)
  return claim.evidence.reduce((best, e) => (score(e) > score(best) ? e : best)).rank
}

function Passage({ item, role }: { item: Evidence; role: 'decides' | 'other' | 'none' }) {
  return (
    <li className="flex flex-col gap-2.5 border-b border-[#f0f1f3] px-[22px] py-[18px] last:border-b-0">
      <div className="flex items-center justify-between text-xs text-muted">
        <span className="font-mono font-semibold text-ink">#{item.rank}</span>
        {role === 'decides' && <span className="font-semibold text-text">Decides this label</span>}
        {role === 'other' && <span>Not used for this label</span>}
        {item.page != null && <span className="font-mono">p. {item.page}</span>}
      </div>
      <blockquote className="m-0 whitespace-pre-line border-l-2 border-[#d1d5db] pl-3 text-sm leading-[1.55] text-[#1f2937]">
        {item.chunk_text}
      </blockquote>
      <dl
        className={`m-0 grid grid-cols-[84px_minmax(0,1fr)_40px] items-center gap-x-2.5 gap-y-1.5 text-xs text-text ${
          role === 'other' ? 'opacity-50' : ''
        }`}
      >
        <Bar kind="e" label="Entailment" value={item.nli.entailment} />
        <Bar kind="n" label="Neutral" value={item.nli.neutral} />
        <Bar kind="c" label="Contradiction" value={item.nli.contradiction} />
      </dl>
    </li>
  )
}

type Props = { claim: Claim; total: number }

/** The claim, its verdict, and the document passages (best first) behind it. */
export default function EvidencePanel({ claim, total }: Props) {
  const passages = [...claim.evidence].sort((a, b) => a.rank - b.rank)
  const decider = decidingRank(claim)
  return (
    <>
      <div className="flex flex-col gap-3 border-b border-line px-[22px] py-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="m-0 text-[13px] font-semibold text-text">
            Evidence · claim <span className="font-mono">{claim.index + 1}</span> of <span className="font-mono">{total}</span>
          </h2>
          <LabelBadge label={claim.label}>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{percent(claim.confidence)}%</span>
          </LabelBadge>
        </div>
        <p className="m-0 text-base font-medium leading-normal">{claim.text}</p>
        <p className="m-0 text-[13px] leading-normal text-muted">{LABELS[claim.label].explain}</p>
      </div>
      {passages.length === 0 ? (
        <p className="m-0 px-[22px] py-5 text-sm text-muted">No passages from the document were compared with this claim.</p>
      ) : (
        <ol className="m-0 list-none p-0" aria-label="Closest passages in the document">
          {passages.map((p) => (
            <Passage key={p.rank} item={p} role={decider === null ? 'none' : p.rank === decider ? 'decides' : 'other'} />
          ))}
        </ol>
      )}
    </>
  )
}
