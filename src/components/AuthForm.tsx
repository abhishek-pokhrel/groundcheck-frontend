import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/context'
import ErrorBanner from './ErrorBanner'
import Logo from './Logo'

type Mode = 'login' | 'signup'

const tab = 'flex-1 rounded-[5px] px-2.5 py-2.5 text-center text-sm font-medium text-text no-underline min-h-10'
const tabActive = 'bg-surface text-ink shadow-[0_0_0_1px_var(--color-line)]'

export default function AuthForm({ mode }: { mode: Mode }) {
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [confirmEmail, setConfirmEmail] = useState(false)
  const login = mode === 'login'
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/'

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setPending(true)
    const result = login ? await signIn(email.trim(), password) : await signUp(email.trim(), password)
    setPending(false)
    if (result.error) return setError(result.error)
    if ('needsConfirmation' in result && result.needsConfirmation) return setConfirmEmail(true)
    navigate(from, { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-7 px-5 py-12">
      <Logo size={28} />
      <main className="flex w-full max-w-[420px] flex-col gap-5 rounded-[10px] border border-line bg-surface p-8">
        <nav aria-label="Account" className="flex gap-1 rounded-card bg-page p-1">
          <Link to="/login" state={location.state} className={`${tab} ${login ? tabActive : ''}`} aria-current={login ? 'page' : undefined}>
            Log in
          </Link>
          <Link to="/signup" state={location.state} className={`${tab} ${login ? '' : tabActive}`} aria-current={login ? undefined : 'page'}>
            Sign up
          </Link>
        </nav>

        {confirmEmail ? (
          <div role="status" className="flex flex-col gap-2">
            <h1 className="text-[22px] font-semibold">Check your email</h1>
            <p className="text-sm leading-relaxed text-muted">
              We sent a confirmation link to <strong className="text-ink">{email.trim()}</strong>. Open it, then come
              back here and log in.
            </p>
            <Link to="/login" className="mt-2 text-sm">
              Go to log in
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-[22px] font-semibold">{login ? 'Welcome back' : 'Create your account'}</h1>
              <p className="text-sm leading-normal text-muted">Check an AI answer against your own documents.</p>
            </div>
            <ErrorBanner message={error} />
            <form onSubmit={onSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-[13px] font-semibold text-text">
                  Work email
                </label>
                <input id="email" className="field" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="password" className="text-[13px] font-semibold text-text">
                  Password
                </label>
                <input
                  id="password"
                  className="field"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={login ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {!login && <span className="text-xs text-muted">At least 6 characters.</span>}
              </div>
              <button type="submit" className="btn btn-primary mt-1 w-full" disabled={pending}>
                {pending ? (login ? 'Logging in…' : 'Creating account…') : login ? 'Log in' : 'Create account'}
              </button>
            </form>
            <p className="text-center text-[13px] text-muted">
              {login ? (
                <>
                  New here? <Link to="/signup">Create an account</Link> with your email.
                </>
              ) : (
                <>
                  Already have an account? <Link to="/login">Log in</Link>.
                </>
              )}
            </p>
          </>
        )}
      </main>
      <p className="text-xs text-muted">Your documents stay private to your account.</p>
    </div>
  )
}
