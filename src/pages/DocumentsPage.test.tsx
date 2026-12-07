import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { DocumentSummary } from '../lib/types'
import { renderWithAuth } from '../test/auth'
import { API, server } from '../test/server'
import DocumentsPage from './DocumentsPage'

const mk = (id: string, name: string): DocumentSummary => ({
  id, name, source_type: 'pdf', page_count: 14, char_count: 10,
  created_at: '2026-11-18T10:00:00Z', updated_at: '2026-11-18T10:00:00Z',
})

/** Stateful fake of the documents endpoints. */
function fakeServer(initial: DocumentSummary[]) {
  let items = [...initial]
  const calls: string[] = []
  server.use(
    http.get(`${API}/v1/documents`, () => HttpResponse.json({ items })),
    http.patch(`${API}/v1/documents/:id`, async ({ params, request }) => {
      const { name } = (await request.json()) as { name: string }
      items = items.map((d) => (d.id === params.id ? { ...d, name } : d))
      calls.push(`PATCH ${params.id} ${name}`)
      return HttpResponse.json(items.find((d) => d.id === params.id))
    }),
    http.delete(`${API}/v1/documents/:id`, ({ params }) => {
      items = items.filter((d) => d.id !== params.id)
      calls.push(`DELETE ${params.id}`)
      return new HttpResponse(null, { status: 204 })
    }),
  )
  return calls
}

const page = () =>
  renderWithAuth(
    <Routes>
      <Route path="/documents" element={<DocumentsPage />} />
      <Route path="/documents/:id" element={<p>Detail</p>} />
    </Routes>,
    undefined,
    '/documents',
  )

describe('DocumentsPage', () => {
  it('shows the empty state with an uploader', async () => {
    fakeServer([])
    page()
    expect(await screen.findByText(/No documents yet/)).toBeInTheDocument()
    expect(screen.getByLabelText('Choose a PDF or .txt file')).toBeInTheDocument()
  })

  it('lists documents as a table linking to the detail page', async () => {
    fakeServer([mk('a', 'Leave.pdf'), mk('b', 'Travel.pdf')])
    page()
    expect(await screen.findByRole('link', { name: 'Leave.pdf' })).toHaveAttribute('href', '/documents/a')
    expect(screen.getAllByRole('row')).toHaveLength(3)
    expect(screen.getAllByText('18 Nov 2026')).toHaveLength(2)
  })

  it('renames inline and shows the new name', async () => {
    const calls = fakeServer([mk('a', 'Leave.pdf')])
    page()
    await userEvent.click(await screen.findByRole('button', { name: 'Rename Leave.pdf' }))
    const input = screen.getByLabelText('Document name')
    await userEvent.clear(input)
    await userEvent.type(input, '  Leave 2026  ')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('link', { name: 'Leave 2026' })).toBeInTheDocument()
    expect(calls).toEqual(['PATCH a Leave 2026'])
  })

  it('rejects an empty name without calling the API, and cancel keeps the old name', async () => {
    const calls = fakeServer([mk('a', 'Leave.pdf')])
    page()
    await userEvent.click(await screen.findByRole('button', { name: 'Rename Leave.pdf' }))
    await userEvent.clear(screen.getByLabelText('Document name'))
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a name.')
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('link', { name: 'Leave.pdf' })).toBeInTheDocument()
    expect(calls).toEqual([])
  })

  it('shows the server error when rename fails', async () => {
    fakeServer([mk('a', 'Leave.pdf')])
    server.use(http.patch(`${API}/v1/documents/a`, () => HttpResponse.json({ error: { code: 'validation_error', message: 'Name is too long.' } }, { status: 422 })))
    page()
    await userEvent.click(await screen.findByRole('button', { name: 'Rename Leave.pdf' }))
    await userEvent.type(screen.getByLabelText('Document name'), 'x')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Name is too long.')
  })

  it('asks before deleting; cancel deletes nothing', async () => {
    const calls = fakeServer([mk('a', 'Leave.pdf')])
    page()
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Leave.pdf' }))
    const dialog = screen.getByRole('alertdialog')
    expect(within(dialog).getByText(/Past checks stay in your history/)).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(calls).toEqual([])
  })

  it('deletes after confirming and falls back to the empty state', async () => {
    const calls = fakeServer([mk('a', 'Leave.pdf')])
    page()
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Leave.pdf' }))
    await userEvent.click(screen.getByRole('button', { name: 'Delete document' }))
    expect(await screen.findByText(/No documents yet/)).toBeInTheDocument()
    expect(calls).toEqual(['DELETE a'])
  })

  it('keeps the dialog open and shows the error when delete fails', async () => {
    fakeServer([mk('a', 'Leave.pdf')])
    server.use(http.delete(`${API}/v1/documents/a`, () => HttpResponse.json({ error: { code: 'internal_error', message: 'Something went wrong on our side.' } }, { status: 500 })))
    page()
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Leave.pdf' }))
    await userEvent.click(screen.getByRole('button', { name: 'Delete document' }))
    expect(await within(screen.getByRole('alertdialog')).findByRole('alert')).toHaveTextContent('Something went wrong on our side.')
  })

  it('offers retry when the list cannot load', async () => {
    server.use(http.get(`${API}/v1/documents`, () => HttpResponse.json({ error: { code: 'internal_error', message: 'Something went wrong on our side.' } }, { status: 500 })))
    page()
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
