import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { makeAuth, renderWithAuth } from '../test/auth'
import LoginPage from './LoginPage'
import SignupPage from './SignupPage'

function app() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/" element={<p>Home</p>} />
      <Route path="/documents" element={<p>Library page</p>} />
    </Routes>
  )
}

async function fill(email = 'a@b.com', password = 'secret1') {
  await userEvent.type(screen.getByLabelText('Work email'), email)
  await userEvent.type(screen.getByLabelText('Password'), password)
}

describe('LoginPage', () => {
  it('logs in and goes to the app', async () => {
    const auth = makeAuth({ session: null })
    renderWithAuth(app(), auth, '/login')
    await fill(' a@b.com ', 'secret1')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(auth.signIn).toHaveBeenCalledWith('a@b.com', 'secret1') // email is trimmed
    expect(await screen.findByText('Home')).toBeInTheDocument()
  })

  it('shows the error and stays on the page when login fails', async () => {
    const auth = makeAuth({ session: null, signIn: vi.fn(async () => ({ error: "That email or password isn't right." })) })
    renderWithAuth(app(), auth, '/login')
    await fill()
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent("That email or password isn't right.")
    expect(screen.queryByText('Home')).not.toBeInTheDocument()
  })

  it('disables the button while logging in', async () => {
    let finish: () => void = () => {}
    const signIn = vi.fn(() => new Promise<{ error?: string }>((resolve) => (finish = () => resolve({}))))
    renderWithAuth(app(), makeAuth({ session: null, signIn }), '/login')
    await fill()
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(screen.getByRole('button', { name: 'Logging in…' })).toBeDisabled()
    finish()
    await waitFor(() => expect(screen.getByText('Home')).toBeInTheDocument())
  })

  it('returns the user to the page they came from', async () => {
    const auth = makeAuth({ session: null })
    // RequireAuth redirects to /login with this state
    renderWithAuth(app(), auth, { pathname: '/login', state: { from: { pathname: '/documents' } } })
    await fill()
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByText('Library page')).toBeInTheDocument()
  })

  it('links to sign up and marks the current tab', () => {
    renderWithAuth(app(), makeAuth({ session: null }), '/login')
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/signup')
  })
})

describe('SignupPage', () => {
  it('creates the account and goes to the app when no confirmation is needed', async () => {
    const auth = makeAuth({ session: null, signUp: vi.fn(async () => ({ needsConfirmation: false })) })
    renderWithAuth(app(), auth, '/signup')
    await fill()
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(auth.signUp).toHaveBeenCalledWith('a@b.com', 'secret1')
    expect(await screen.findByText('Home')).toBeInTheDocument()
  })

  it('shows the "check your email" state when confirmation is on', async () => {
    const auth = makeAuth({ session: null, signUp: vi.fn(async () => ({ needsConfirmation: true })) })
    renderWithAuth(app(), auth, '/signup')
    await fill('new@user.com')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByRole('heading', { name: 'Check your email' })).toBeInTheDocument()
    expect(screen.getByText('new@user.com')).toBeInTheDocument()
    expect(screen.queryByText('Home')).not.toBeInTheDocument()
  })

  it('shows signup errors', async () => {
    const auth = makeAuth({
      session: null,
      signUp: vi.fn(async () => ({ error: 'An account with that email already exists. Try logging in instead.' })),
    })
    renderWithAuth(app(), auth, '/signup')
    await fill()
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('already exists')
  })
})
