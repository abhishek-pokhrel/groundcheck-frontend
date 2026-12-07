import type { ReactElement } from 'react'
import type { Label } from './types'

type LabelInfo = {
  name: string
  /** Tailwind classes for badges and legends (token colours, never raw hex). */
  text: string
  badge: string
  /** Distinct underline per label, so the result never relies on colour alone. */
  underline: string
  explain: string
  icon: (size: number) => ReactElement
}

const stroke = { stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const

export const LABELS: Record<Label, LabelInfo> = {
  supported: {
    name: 'Supported',
    text: 'text-supported',
    badge: 'bg-supported-bg text-supported',
    underline: 'underline decoration-supported decoration-solid decoration-2',
    explain: 'A passage in the document backs this claim.',
    icon: (size) => (
      <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3 8.5l3.2 3L13 4.5" {...stroke} />
      </svg>
    ),
  },
  contradicted: {
    name: 'Contradicted',
    text: 'text-contradicted',
    badge: 'bg-contradicted-bg text-contradicted',
    underline: 'underline decoration-contradicted decoration-wavy decoration-[1.5px]',
    explain: 'A passage in the document says something different.',
    icon: (size) => (
      <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <path d="M4 4l8 8M12 4l-8 8" {...stroke} />
      </svg>
    ),
  },
  not_found: {
    name: 'Not found',
    text: 'text-notfound',
    badge: 'bg-notfound-bg text-notfound',
    underline: 'underline decoration-notfound decoration-dashed decoration-2',
    explain: "The document doesn't clearly say this.",
    icon: (size) => (
      <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <path d="M5.8 5.8a2.3 2.3 0 1 1 3.3 2.1c-.7.4-1.1.9-1.1 1.6v.6" {...stroke} />
        <circle cx="8" cy="12.9" r="1.1" fill="currentColor" />
      </svg>
    ),
  },
}

export const percent = (x: number) => Math.round(x * 100)
