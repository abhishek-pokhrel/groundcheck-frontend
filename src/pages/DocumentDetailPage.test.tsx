import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { renderWithAuth } from '../test/auth'
import { API, server } from '../test/server'
import DocumentDetailPage from './DocumentDetailPage'

const DOC = {
  id: 'd1', name: 'Leave Policy.pdf', source_type: 'pdf', page_count: 14, char_count: 40,
  created_at: '2026-11-18T10:00:00Z', updated_at: '2026-11-18T10:00:00Z',
  content: 'Employees may carry over five days.\n\nSecond paragraph.',
}
const page = () =>
  renderWithAuth(<Routes><Route path="/documents/:id" element={<DocumentDetailPage />} /></Routes>, undefined, '/documents/d1')

describe('DocumentDetailPage', () => {
  it('shows name, details, text and a link that preselects the document', async () => {
    server.use(http.get(`${API}/v1/documents/d1`, () => HttpResponse.json(DOC)))
    page()
    expect(await screen.findByRole('heading', { name: 'Leave Policy.pdf' })).toBeInTheDocument()
    expect(screen.getByText('PDF · 14 pages · added 18 Nov 2026')).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Document text' })).toHaveTextContent('Employees may carry over five days.')
    expect(screen.getByRole('link', { name: 'Check an answer against this' })).toHaveAttribute('href', '/checks/new?document=d1')
  })

  it('shows not found for a missing or foreign document', async () => {
    server.use(http.get(`${API}/v1/documents/d1`, () => HttpResponse.json({ error: { code: 'not_found', message: 'Document not found.' } }, { status: 404 })))
    page()
    expect(await screen.findByRole('heading', { name: 'Document not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to library' })).toHaveAttribute('href', '/documents')
  })

  it('offers retry on server errors', async () => {
    server.use(http.get(`${API}/v1/documents/d1`, () => HttpResponse.json({ error: { code: 'internal_error', message: 'Something went wrong on our side.' } }, { status: 500 })))
    page()
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong on our side.')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
