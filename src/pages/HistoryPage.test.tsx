import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { CheckSummary } from '../lib/types'
import { renderWithAuth } from '../test/auth'
import { API, server } from '../test/server'
import HistoryPage from './HistoryPage'

const mk = (n: number, extra: Partial<CheckSummary> = {}): CheckSummary => ({
  id: `c${n}`, document_id: 'd1', document_name: 'Leave.pdf', question: null,
  answer_preview: `Answer number ${n}`, grounded_score: 25,
  counts: { supported: 1, contradicted: 1, not_found: 2 },
  created_at: '2026-11-25T13:38:00Z', ...extra,
})

function fake(all: CheckSummary[]) {
  const requests: string[] = []
  server.use(
    http.get(`${API}/v1/checks`, ({ request }) => {
      const u = new URL(request.url)
      const limit = Number(u.searchParams.get('limit'))
      const offset = Number(u.searchParams.get('offset'))
      requests.push(`${limit}/${offset}`)
      return HttpResponse.json({ items: all.slice(offset, offset + limit), total: all.length })
    }),
    http.delete(`${API}/v1/checks/:id`, ({ params }) => {
      all.splice(all.findIndex((c) => c.id === params.id), 1)
      return new HttpResponse(null, { status: 204 })
    }),
  )
  return requests
}
const page = () =>
  renderWithAuth(<Routes><Route path="/history" element={<HistoryPage />} /><Route path="/checks/new" element={<p>New</p>} /></Routes>, undefined, '/history')

describe('HistoryPage', () => {
  it('shows an empty state with a link to start', async () => {
    fake([])
    page()
    expect(await screen.findByText(/No checks yet/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'New check' })).toHaveAttribute('href', '/checks/new')
  })

  it('lists checks: question first (else preview), score, counts and a link to the result', async () => {
    fake([mk(1, { question: 'How many days?' }), mk(2)])
    page()
    expect(await screen.findByRole('link', { name: 'How many days?' })).toHaveAttribute('href', '/checks/c1')
    expect(screen.getByRole('link', { name: 'Answer number 2' })).toHaveAttribute('href', '/checks/c2')
    const row = screen.getByRole('link', { name: 'Answer number 2' }).closest('tr') as HTMLElement
    expect(within(row).getByText('25%')).toBeInTheDocument()
    expect(row).toHaveTextContent('Supported1')
    expect(row).toHaveTextContent('Contradicted1')
    expect(row).toHaveTextContent('Not found2')
    expect(screen.getAllByText('Leave.pdf')).toHaveLength(2)
  })

  it('paginates 20 at a time', async () => {
    const requests = fake(Array.from({ length: 25 }, (_, i) => mk(i + 1)))
    page()
    expect(await screen.findByText('Answer number 1')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('Showing 1–20 of 25')
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('Answer number 21')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('Showing 21–25 of 25')
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
    expect(requests).toEqual(['20/0', '20/20'])
  })

  it('asks before deleting and removes the check after confirming', async () => {
    fake([mk(1), mk(2)])
    page()
    const buttons = await screen.findAllByRole('button', { name: /^Delete check from/ })
    await userEvent.click(buttons[0])
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Cancel' }))
    expect(screen.getAllByRole('row')).toHaveLength(3)
    await userEvent.click(buttons[0])
    await userEvent.click(screen.getByRole('button', { name: 'Delete check' }))
    expect(await screen.findAllByRole('row')).toHaveLength(2)
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('steps back a page when its last row is deleted', async () => {
    fake(Array.from({ length: 21 }, (_, i) => mk(i + 1)))
    page()
    await screen.findByText('Answer number 1')
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    await screen.findByText('Answer number 21')
    await userEvent.click(screen.getByRole('button', { name: /^Delete check from/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Delete check' }))
    expect(await screen.findByText('Answer number 1')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('Showing 1–20 of 20')
  })

  it('keeps the dialog open with the error when delete fails', async () => {
    fake([mk(1)])
    server.use(http.delete(`${API}/v1/checks/c1`, () => HttpResponse.json({ error: { code: 'internal_error', message: 'Something went wrong on our side.' } }, { status: 500 })))
    page()
    await userEvent.click(await screen.findByRole('button', { name: /^Delete check from/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Delete check' }))
    expect(await within(screen.getByRole('alertdialog')).findByRole('alert')).toHaveTextContent('Something went wrong on our side.')
  })

  it('offers retry when loading fails', async () => {
    server.use(http.get(`${API}/v1/checks`, () => HttpResponse.json({ error: { code: 'internal_error', message: 'Something went wrong on our side.' } }, { status: 500 })))
    page()
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
