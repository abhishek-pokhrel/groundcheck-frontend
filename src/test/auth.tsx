import type { Session } from '@supabase/supabase-js'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter, type InitialEntry } from 'react-router-dom'
import { vi } from 'vitest'
import { AuthContext, type AuthValue } from '../auth/context'

export const fakeSession = { user: { email: 'priya@northwind.com' }, access_token: 'tok' } as Session

export function makeAuth(overrides: Partial<AuthValue> = {}): AuthValue {
  return {
    session: fakeSession,
    loading: false,
    signIn: vi.fn(async () => ({})),
    signUp: vi.fn(async () => ({})),
    signOut: vi.fn(async () => {}),
    ...overrides,
  }
}

export function renderWithAuth(ui: ReactElement, auth: AuthValue = makeAuth(), route: InitialEntry = '/') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={auth}>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  )
}
