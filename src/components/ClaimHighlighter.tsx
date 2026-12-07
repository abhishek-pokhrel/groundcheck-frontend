import { LABELS } from '../lib/labels'
import type { Claim } from '../lib/types'

type Props = {
  answer: string
  claims: Claim[]
  selected: number | null
  onSelect: (index: number) => void
}

/**
 * Renders the answer with every claim wrapped in a focusable button.
 *
 * Offsets from the API count Unicode code points (Python), while JS strings count UTF-16 units,
 * so we slice an array of code points. Text between claims (and anything unclaimed) stays visible.
 */
export default function ClaimHighlighter({ answer, claims, selected, onSelect }: Props) {
  const chars = Array.from(answer)
  const ordered = [...claims].sort((a, b) => a.start_char - b.start_char)
  const parts: React.ReactNode[] = []
  let cursor = 0

  for (const claim of ordered) {
    const start = Math.max(claim.start_char, cursor) // defensive: never overlap a previous claim
    const end = Math.min(claim.end_char, chars.length)
    if (start >= end) continue
    if (start > cursor) parts.push(chars.slice(cursor, start).join(''))
    parts.push(
      <ClaimButton key={claim.index} claim={claim} text={chars.slice(start, end).join('')} isSelected={selected === claim.index} onSelect={onSelect} />,
    )
    cursor = end
  }
  if (cursor < chars.length) parts.push(chars.slice(cursor).join(''))

  return <p className="m-0 max-w-[72ch] whitespace-pre-wrap text-lg leading-[1.8]">{parts}</p>
}

function ClaimButton({
  claim,
  text,
  isSelected,
  onSelect,
}: {
  claim: Claim
  text: string
  isSelected: boolean
  onSelect: (index: number) => void
}) {
  const key = claim.label === 'not_found' ? 'notfound' : claim.label
  return (
    <button
      type="button"
      className={`claim claim-${key} ${isSelected ? 'is-selected' : ''}`}
      aria-current={isSelected ? 'true' : undefined}
      aria-label={`Claim ${claim.index + 1}, ${LABELS[claim.label].name}: ${text}`}
      onClick={() => onSelect(claim.index)}
    >
      <sup aria-hidden="true">{claim.index + 1}</sup>
      {text}
    </button>
  )
}
