import { LABELS } from '../lib/labels'
import type { Label } from '../lib/types'

/** Icon + text + colour. Never colour alone. */
export default function LabelBadge({ label, children }: { label: Label; children?: React.ReactNode }) {
  const info = LABELS[label]
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-badge py-[3px] pl-1.5 pr-2 text-xs font-semibold leading-tight ${info.badge}`}>
      {info.icon(12)}
      {info.name}
      {children}
    </span>
  )
}
