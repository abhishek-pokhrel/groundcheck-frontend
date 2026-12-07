import type { DocumentSummary } from './types'

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso))
}

export function countWords(text: string): number {
  const t = text.trim()
  return t ? t.split(/\s+/).length : 0
}

/** "PDF · 14 pages · added 18 Nov 2026" (text files have no page count). */
export function documentMeta(doc: DocumentSummary): string {
  const parts: string[] = [doc.source_type.toUpperCase()]
  if (doc.page_count != null) parts.push(`${doc.page_count} ${doc.page_count === 1 ? 'page' : 'pages'}`)
  parts.push(`added ${formatDate(doc.created_at)}`)
  return parts.join(' · ')
}

const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
})
export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso)).replace(/,? (\d\d:\d\d)$/, ', $1')
}
