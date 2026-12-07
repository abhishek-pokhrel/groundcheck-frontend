import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { API, server } from './server'

// Pages call the real api.ts; give it a token and a base URL that MSW intercepts.
vi.mock('../lib/supabase', () => ({
  getAccessToken: async () => 'test-token',
  getSupabase: () => {
    throw new Error('Supabase is not available in tests')
  },
}))
vi.stubEnv('VITE_API_BASE_URL', API)

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  server.resetHandlers()
  cleanup()
})
afterAll(() => server.close())

// jsdom has no matchMedia. Default to a desktop viewport; tests can override with setViewport().
export function setViewport(desktop: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: desktop,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}
setViewport(true)
