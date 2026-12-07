import { LABELS } from '../lib/labels'
import type { CheckResult, Label } from '../lib/types'

const order: Label[] = ['supported', 'contradicted', 'not_found']
const sample: Record<Label, string> = {
  supported: 'Solid underline',
  contradicted: 'Wavy underline',
  not_found: 'Dashed underline',
}

export default function GroundedScore({ result }: { result: Pick<CheckResult, 'grounded_score' | 'counts'> }) {
  const { counts } = result
  const total = counts.supported + counts.contradicted + counts.not_found
  return (
    <div
      role="group"
      aria-label="Grounded score"
      className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-4"
    >
      <div className="col-span-2 flex flex-col gap-1.5 bg-surface px-[18px] py-4 md:col-span-1">
        <span className="text-xs font-medium text-muted">Grounded</span>
        <span className="font-mono text-[32px] font-semibold leading-none">{Math.round(result.grounded_score)}%</span>
        <span className="text-xs text-muted">
          {total === 0 ? 'No claims found' : `${counts.supported} of ${total} ${total === 1 ? 'claim' : 'claims'} supported`}
        </span>
      </div>
      {order.map((label) => {
        const info = LABELS[label]
        return (
          <div key={label} className="flex flex-col gap-1.5 bg-surface px-[18px] py-4">
            <span className={`flex items-center gap-1.5 text-xs font-semibold ${info.text}`}>
              {info.icon(14)}
              {info.name}
            </span>
            <span className="font-mono text-[32px] font-semibold leading-none">{counts[label]}</span>
            <span className={`w-fit text-xs text-muted underline-offset-4 ${info.underline}`}>{sample[label]}</span>
          </div>
        )
      })}
    </div>
  )
}
