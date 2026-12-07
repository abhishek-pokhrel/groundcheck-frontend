import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { API, server } from '../test/server'
import { renderWithAuth } from '../test/auth'
import type { DocumentSummary } from '../lib/types'
import NewCheckPage from './NewCheckPage'

const doc = (id: string, name: string, extra: Partial<DocumentSummary> = {}): DocumentSummary => ({
  id,
  name,
  source_type: 'pdf',
  page_count: 14,
  char_count: 1000,
  created_at: '2026-11-18T10:00:00Z',
  updated_at: '2026-11-18T10:00:00Z',
  ...extra,
})
const POLICY = doc('d1', 'Northwind Leave Policy 2026.pdf')
const TRAVEL = doc('d2', 'Travel Policy.pdf', { page_count: 9 })
const NOTES = doc('d3', 'Remote Work.txt', { source_type: 'txt', page_count: null })

const listDocs = (items: DocumentSummary[]) =>
  server.use(http.get(`${API}/v1/documents`, () => HttpResponse.json({ items })))

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>
}
function renderPage(route = '/checks/new') {
  return renderWithAuth(
    <Routes>
      <Route path="/checks/new" element={<NewCheckPage />} />
      <Route path="/checks/:id" element={<Where />} />
    </Routes>,
    undefined,
    route,
  )
}

const checkButton = () => screen.getByRole('button', { name: 'Check answer' })
const answerBox = () => screen.getByLabelText('AI answer')

afterEach(() => vi.useRealTimers())

describe('first-time user (empty library)', () => {
  it('explains the three steps, the empty state and why Check is disabled', async () => {
    listDocs([])
    renderPage()
    expect(await screen.findByText('Your library is empty. Upload a document to start.')).toBeInTheDocument()
    expect(screen.getByText('You add a document')).toBeInTheDocument()
    expect(screen.getByText('We check every claim')).toBeInTheDocument()
    expect(checkButton()).toBeDisabled()
    expect(screen.getByText('Choose a document and paste an answer to continue.')).toBeInTheDocument()
  })

  it('uploads a file, selects it and enables Check once an answer is pasted', async () => {
    const uploaded = doc('new1', 'policy.txt', { source_type: 'txt', page_count: null })
    let items: DocumentSummary[] = []
    server.use(
      http.get(`${API}/v1/documents`, () => HttpResponse.json({ items })),
      http.post(`${API}/v1/documents`, () => {
        items = [uploaded] // the server now has it, so the refetch after upload returns it
        return HttpResponse.json({ ...uploaded, content: 'x' }, { status: 201 })
      }),
    )
    renderPage()
    await screen.findByText('Your library is empty. Upload a document to start.')
    await userEvent.upload(screen.getByLabelText('Choose a PDF or .txt file'), new File(['hello'], 'policy.txt', { type: 'text/plain' }))
    const radio = await screen.findByRole('radio', { name: /policy\.txt/ })
    expect(radio).toBeChecked()
    await userEvent.type(answerBox(), 'You can carry over ten days.')
    expect(checkButton()).toBeEnabled()
    expect(screen.queryByText('You add a document')).not.toBeInTheDocument() // explainer is for first-timers
  })

  it('rejects a wrong file type and an oversized file before uploading anything', async () => {
    listDocs([])
    const user = userEvent.setup({ applyAccept: false })
    renderPage()
    await screen.findByText('Your library is empty. Upload a document to start.')
    const input = screen.getByLabelText('Choose a PDF or .txt file')
    await user.upload(input, new File(['x'], 'notes.docx'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Please upload a PDF or a .txt file.')
    await user.upload(input, new File([new ArrayBuffer(5 * 1024 * 1024 + 1)], 'big.pdf'))
    expect(await screen.findByRole('alert')).toHaveTextContent('That file is larger than 5 MB.')
    // no POST handler registered: msw would fail the test if a request had been sent
  })

  it('shows the backend message when the upload is rejected', async () => {
    listDocs([])
    const message = "We couldn't find any text in this PDF. It may be a scanned image."
    server.use(
      http.post(`${API}/v1/documents`, () =>
        HttpResponse.json({ error: { code: 'document_unreadable', message } }, { status: 422 }),
      ),
    )
    renderPage()
    await screen.findByText('Your library is empty. Upload a document to start.')
    await userEvent.upload(screen.getByLabelText('Choose a PDF or .txt file'), new File(['x'], 'scan.pdf', { type: 'application/pdf' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(message)
  })
})

describe('with documents', () => {
  it('lists documents with their details and selects the newest by default', async () => {
    listDocs([POLICY, TRAVEL, NOTES])
    renderPage()
    const radios = await screen.findAllByRole('radio')
    expect(radios).toHaveLength(3)
    expect(radios[0]).toBeChecked()
    expect(screen.getByText('PDF · 14 pages · added 18 Nov 2026')).toBeInTheDocument()
    expect(screen.getByText('TXT · added 18 Nov 2026')).toBeInTheDocument()
    expect(screen.queryByText('You add a document')).not.toBeInTheDocument()
  })

  it('preselects the document from ?document=', async () => {
    listDocs([POLICY, TRAVEL])
    renderPage('/checks/new?document=d2')
    expect(await screen.findByRole('radio', { name: /Travel Policy/ })).toBeChecked()
  })

  it('counts words live and blocks answers over 600 words', async () => {
    listDocs([POLICY])
    renderPage()
    await screen.findAllByRole('radio')
    expect(checkButton()).toBeDisabled()
    expect(screen.getByText('0 / 600 words')).toBeInTheDocument()
    await userEvent.type(answerBox(), 'one two three')
    expect(screen.getByText('3 / 600 words')).toBeInTheDocument()
    expect(checkButton()).toBeEnabled()
    await userEvent.clear(answerBox())
    await userEvent.click(answerBox())
    await userEvent.paste('word '.repeat(601))
    expect(screen.getByText(/601 \/ 600 words · too long/)).toBeInTheDocument()
    expect(checkButton()).toBeDisabled()
    expect(answerBox()).toHaveAttribute('aria-invalid', 'true')
  })

  it('an answer of only spaces does not count', async () => {
    listDocs([POLICY])
    renderPage()
    await screen.findAllByRole('radio')
    await userEvent.type(answerBox(), '   ')
    expect(checkButton()).toBeDisabled()
  })

  it('submits the chosen document, question and answer, then opens the result', async () => {
    listDocs([POLICY, TRAVEL])
    let body: unknown
    server.use(
      http.post(`${API}/v1/checks`, async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ id: 'c42' }, { status: 201 })
      }),
    )
    renderPage()
    await userEvent.click(await screen.findByRole('radio', { name: /Travel Policy/ }))
    await userEvent.type(screen.getByLabelText(/Question you asked/), '  How many days?  ')
    await userEvent.type(answerBox(), 'You can carry over ten days.')
    await userEvent.click(checkButton())
    expect(await screen.findByTestId('where')).toHaveTextContent('/checks/c42')
    expect(body).toEqual({ document_id: 'd2', answer: 'You can carry over ten days.', question: 'How many days?' })
  })

  it('leaves the question out when it is blank', async () => {
    listDocs([POLICY])
    let body: Record<string, unknown> = {}
    server.use(
      http.post(`${API}/v1/checks`, async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>
        return HttpResponse.json({ id: 'c1' }, { status: 201 })
      }),
    )
    renderPage()
    await screen.findAllByRole('radio')
    await userEvent.type(answerBox(), 'Some answer here.')
    await userEvent.click(checkButton())
    await screen.findByTestId('where')
    expect(body).not.toHaveProperty('question')
  })

  it('shows the API error message verbatim and keeps what the user typed', async () => {
    listDocs([POLICY])
    server.use(
      http.post(`${API}/v1/checks`, () =>
        HttpResponse.json({ error: { code: 'answer_too_long', message: 'The answer is longer than 600 words.' } }, { status: 422 }),
      ),
    )
    renderPage()
    await screen.findAllByRole('radio')
    await userEvent.type(answerBox(), 'My answer text.')
    await userEvent.click(checkButton())
    expect(await screen.findByRole('alert')).toHaveTextContent('The answer is longer than 600 words.')
    expect(answerBox()).toHaveValue('My answer text.')
    expect(checkButton()).toBeEnabled()
  })

  it('shows progress while checking, locks the form, and can be cancelled', async () => {
    listDocs([POLICY])
    server.use(http.post(`${API}/v1/checks`, async () => (await delay('infinite'), HttpResponse.json({}))))
    renderPage()
    await screen.findAllByRole('radio')
    await userEvent.type(answerBox(), 'My answer text.')
    await userEvent.click(checkButton())
    const checking = await screen.findByRole('button', { name: 'Checking…' })
    expect(checking).toBeDisabled()
    expect(answerBox()).toBeDisabled()
    expect(screen.getByText('Checking your answer')).toBeInTheDocument()
    expect(screen.queryByText(/starting up/)).not.toBeInTheDocument() // not yet: only after 8 s

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(answerBox()).toBeEnabled())
    expect(answerBox()).toHaveValue('My answer text.')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument() // cancelling is not an error
    expect(checkButton()).toBeEnabled()
  })

  it('after 8 seconds explains that the first check can take longer', async () => {
    listDocs([POLICY])
    server.use(http.post(`${API}/v1/checks`, async () => (await delay('infinite'), HttpResponse.json({}))))
    renderPage()
    await screen.findAllByRole('radio')
    await userEvent.type(answerBox(), 'My answer text.')
    vi.useFakeTimers({ shouldAdvanceTime: true })
    await userEvent.click(checkButton())
    await screen.findByRole('button', { name: 'Checking…' })
    act(() => vi.advanceTimersByTime(7900))
    expect(screen.queryByText(/starting up/)).not.toBeInTheDocument()
    act(() => vi.advanceTimersByTime(200))
    expect(screen.getByText(/The checker is starting up after a quiet period/)).toBeInTheDocument()
  })

  it('offers a retry when the library cannot be loaded', async () => {
    server.use(http.get(`${API}/v1/documents`, () => HttpResponse.json({ error: { code: 'internal_error', message: 'Something went wrong on our side.' } }, { status: 500 })))
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong on our side.')
    listDocs([POLICY])
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('radio', { name: /Northwind/ })).toBeInTheDocument()
  })
})
