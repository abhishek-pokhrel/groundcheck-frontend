import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { makeAuth, renderWithAuth } from '../test/auth'
import RequireAuth from './RequireAuth'

function app() {
  return (
    <Routes>
      <Route path="/login" element={<p>Login screen</p>} />
      <Route element={<RequireAuth />}>
        <Route path="/documents" element={<p>Private library</p>} />
      </Route>
    </Routes>
  )
}

describe('RequireAuth', () => {
  it('redirects to /login when logged out', () => {
    renderWithAuth(app(), makeAuth({ session: null }), '/documents')
    expect(screen.getByText('Login screen')).toBeInTheDocument()
    expect(screen.queryByText('Private library')).not.toBeInTheDocument()
  })

  it('shows the page when logged in', () => {
    renderWithAuth(app(), makeAuth(), '/documents')
    expect(screen.getByText('Private library')).toBeInTheDocument()
  })

  it('waits while the session is still loading (no flash of the login page)', () => {
    renderWithAuth(app(), makeAuth({ session: null, loading: true }), '/documents')
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.queryByText('Login screen')).not.toBeInTheDocument()
  })
})
