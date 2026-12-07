import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { claim } from '../test/fixtures'
import { CHECK } from '../test/fixtures'
import { renderWithAuth } from '../test/auth'
import { API, server } from '../test/server'
import { setViewport } from '../test/setup'
import CheckResultPage from './CheckResultPage'

const serve = (body: unknown = CHECK, status = 200) =>
  server.use(http.get(`${API}/v1/checks/c1`, () => HttpResponse.json(body as object, { status })))

function renderPage() {
  return renderWithAuth(
    <Routes>
      <Route path="/checks/:id" element={<CheckResultPage />} />
    </Routes>,
    undefined,
    '/checks/c1',
  )
}

describe('CheckResultPage (desktop)', () => {
  it('shows score, counts, claims and selects the first non-supported claim', async () => {
    setViewport(true)
    serve()
    renderPage()
    expect(await screen.findByRole('heading', { name: 'How many days carry over?' })).toBeInTheDocument()
    const score = screen.getByRole('group', { name: 'Grounded score' })
    expect(within(score).getByText('50%')).toBeInTheDocument()
    expect(within(score).getByText('1 of 2 claims supported')).toBeInTheDocument()
    const first = screen.getByRole('button', { name: /^Claim 1, Contradicted/ })
    expect(first).toHaveAttribute('aria-current', 'true')
    const panel = screen.getByRole('complementary', { name: 'Evidence for selected claim' })
    expect(within(panel).getByText('You can carry over 10 days.')).toBeInTheDocument()
    expect(screen.getByText(/Checks work best on statements and facts/)).toBeInTheDocument()
  })

  it('sorts passages by rank and handles a null page', async () => {
    setViewport(true)
    serve()
    renderPage()
    const panel = await screen.findByRole('complementary')
    const items = within(panel).getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('#1')
    expect(items[0]).toHaveTextContent('p. 4')
    expect(items[1]).toHaveTextContent('#2')
    expect(items[1]).not.toHaveTextContent('p.')
  })

  it('clicking another claim updates the evidence panel', async () => {
    setViewport(true)
    serve()
    renderPage()
    await screen.findByRole('complementary')
    await userEvent.click(screen.getByRole('button', { name: /^Claim 2, Supported/ }))
    const panel = screen.getByRole('complementary')
    expect(within(panel).getByText('Days expire in March.')).toBeInTheDocument()
    expect(within(panel).getByText(/Supported/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Claim 2/ })).toHaveAttribute('aria-current', 'true')
  })

  it('selects claim 1 when everything is supported', async () => {
    setViewport(true)
    serve({ ...CHECK, claims: [claim(0, 'You can carry over 10 days.', 0, 'supported', 0.9), claim(1, 'Days expire in March.', 28, 'supported', 0.9)] })
    renderPage()
    expect(await screen.findByRole('button', { name: /^Claim 1/ })).toHaveAttribute('aria-current', 'true')
  })

  it('handles an answer with no claims', async () => {
    setViewport(true)
    serve({ ...CHECK, claims: [], grounded_score: 0, counts: { supported: 0, contradicted: 0, not_found: 0 } })
    renderPage()
    expect(await screen.findByText(/couldn’t find any checkable claims/)).toBeInTheDocument()
    expect(screen.getByText('No claims found')).toBeInTheDocument()
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  })

  it('shows a not-found message for a missing check', async () => {
    setViewport(true)
    serve({ error: { code: 'not_found', message: 'Check not found.' } }, 404)
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Check not found' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('offers retry on other errors', async () => {
    setViewport(true)
    serve({ error: { code: 'internal_error', message: 'Something went wrong on our side.' } }, 500)
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong on our side.')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})

describe('CheckResultPage (mobile)', () => {
  it('uses a bottom sheet with previous / next claim and closes with Escape', async () => {
    setViewport(false)
    serve()
    renderPage()
    expect(await screen.findByRole('button', { name: /View evidence/ })).toBeInTheDocument()
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /View evidence/ }))
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAccessibleName(/claim 1, Contradicted/)
    expect(within(dialog).getByRole('button', { name: /Previous/ })).toBeDisabled()
    await userEvent.click(within(dialog).getByRole('button', { name: /Next claim/ }))
    expect(screen.getByRole('dialog')).toHaveAccessibleName(/claim 2, Supported/)
    expect(within(screen.getByRole('dialog')).getByRole('button', { name: /Next claim/ })).toBeDisabled()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('tapping a claim opens the sheet for it', async () => {
    setViewport(false)
    serve()
    renderPage()
    await userEvent.click(await screen.findByRole('button', { name: /^Claim 2, Supported/ }))
    expect(screen.getByRole('dialog')).toHaveAccessibleName(/claim 2/)
  })
})
