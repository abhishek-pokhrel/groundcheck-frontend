import type { Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'

export type AuthResult = { error?: string }
export type SignUpResult = AuthResult & { needsConfirmation?: boolean }

export type AuthValue = {
  session: Session | null
  /** true until the first session lookup finishes */
  loading: boolean
  signIn: (email: string, password: string) => Promise<AuthResult>
  signUp: (email: string, password: string) => Promise<SignUpResult>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthValue | null>(null)

export function useAuth(): AuthValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>')
  return value
}

/** Turns Supabase's technical messages into ones a first-time user can act on. */
export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return "That email or password isn't right."
  if (m.includes('already registered') || m.includes('already been registered'))
    return 'An account with that email already exists. Try logging in instead.'
  if (m.includes('email not confirmed')) return 'Please confirm your email first. Check your inbox for the link.'
  if (m.includes('password should be at least')) return 'Your password needs at least 6 characters.'
  if (m.includes('rate limit') || m.includes('too many'))
    return 'Too many attempts. Please wait a minute and try again.'
  if (m.includes('fetch') || m.includes('network')) return "We can't reach the server. Check your connection and try again."
  return message
}
