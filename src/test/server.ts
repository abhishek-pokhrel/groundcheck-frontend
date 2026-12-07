import { setupServer } from 'msw/node'

// Handlers are added per test with server.use(...). Unhandled requests fail the test.
export const server = setupServer()

export const API = 'http://api.test'
