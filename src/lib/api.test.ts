import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { API, server } from '../test/server'
import { ApiError, request, type ApiDeps } from './api'

const deps = (token: string | null = 'tok-123'): ApiDeps => ({
  baseUrl: API,
  getToken: async () => token,
  fetch: (...args) => fetch(...args),
})

/** Runs a request that should fail and returns the ApiError. */
async function failure(p: Promise<unknown>): Promise<ApiError> {
  try {
    await p
  } catch (e) {
    expect(e).toBeInstanceOf(ApiError)
    return e as ApiError
  }
  throw new Error('expected the request to fail')
}

describe('request', () => {
  it('attaches the Supabase token as a Bearer header and calls /v1', async () => {
    let auth: string | null = null
    server.use(
      http.get(`${API}/v1/documents`, ({ request: r }) => {
        auth = r.headers.get('authorization')
        return HttpResponse.json({ items: [] })
      }),
    )
    expect(await request('/documents', {}, deps())).toEqual({ items: [] })
    expect(auth).toBe('Bearer tok-123')
  })

  it('tolerates a trailing slash on the base URL', async () => {
    server.use(http.get(`${API}/v1/checks`, () => HttpResponse.json({ items: [], total: 0 })))
    await expect(request('/checks', {}, { ...deps(), baseUrl: `${API}/` })).resolves.toBeDefined()
  })

  it('maps the SPEC error format to ApiError(code, message)', async () => {
    server.use(
      http.get(`${API}/v1/documents/x`, () =>
        HttpResponse.json(
          { error: { code: 'not_found', message: "We couldn't find that." } },
          { status: 404 },
        ),
      ),
    )
    const err = await failure(request('/documents/x', {}, deps()))
    expect(err).toBeInstanceOf(ApiError)
    expect(err).toMatchObject({ code: 'not_found', message: "We couldn't find that.", status: 404 })
  })

  it('keeps the backend message verbatim', async () => {
    const message = "We couldn't find any text in this PDF. It may be a scanned image."
    server.use(
      http.post(`${API}/v1/documents`, () =>
        HttpResponse.json({ error: { code: 'document_unreadable', message } }, { status: 422 }),
      ),
    )
    const err = await failure(request('/documents', { method: 'POST', form: new FormData() }, deps()))
    expect(err.message).toBe(message)
    expect(err.code).toBe('document_unreadable')
  })

  it('falls back to a friendly internal_error when the body is not the SPEC format', async () => {
    server.use(http.get(`${API}/v1/checks`, () => new HttpResponse('<html>Bad gateway</html>', { status: 502 })))
    const err = await failure(request('/checks', {}, deps()))
    expect(err).toMatchObject({ code: 'internal_error', status: 502 })
    expect(err.message).not.toContain('<html>')
  })

  it('turns a network failure into network_error', async () => {
    server.use(http.get(`${API}/v1/checks`, () => HttpResponse.error()))
    const err = await failure(request('/checks', {}, deps()))
    expect(err).toMatchObject({ code: 'network_error', status: 0 })
  })

  it('reports a cancelled request as code "aborted", not as a network error', async () => {
    server.use(http.get(`${API}/v1/checks`, async () => (await delay('infinite'), HttpResponse.json({}))))
    const controller = new AbortController()
    const pending = failure(request('/checks', { signal: controller.signal }, deps()))
    controller.abort()
    expect(await pending).toMatchObject({ code: 'aborted', status: 0 })
  })

  it('does not call the server without a session', async () => {
    let called = false
    server.use(http.get(`${API}/v1/checks`, () => ((called = true), HttpResponse.json({}))))
    const err = await failure(request('/checks', {}, deps(null)))
    expect(err).toMatchObject({ code: 'unauthorized', status: 401 })
    expect(called).toBe(false)
  })

  it('returns undefined for 204', async () => {
    server.use(http.delete(`${API}/v1/documents/1`, () => new HttpResponse(null, { status: 204 })))
    expect(await request('/documents/1', { method: 'DELETE' }, deps())).toBeUndefined()
  })

  it('sends JSON bodies with a JSON content type', async () => {
    let seen: { type: string | null; body: unknown } | undefined
    server.use(
      http.patch(`${API}/v1/documents/1`, async ({ request: r }) => {
        seen = { type: r.headers.get('content-type'), body: await r.json() }
        return HttpResponse.json({})
      }),
    )
    await request('/documents/1', { method: 'PATCH', json: { name: 'New' } }, deps())
    expect(seen).toEqual({ type: 'application/json', body: { name: 'New' } })
  })

  it('sends uploads as multipart without forcing a JSON content type', async () => {
    let type: string | null = null
    let fileText = ''
    server.use(
      http.post(`${API}/v1/documents`, async ({ request: r }) => {
        type = r.headers.get('content-type')
        fileText = await ((await r.formData()).get('file') as Blob).text()
        return HttpResponse.json({}, { status: 201 })
      }),
    )
    const form = new FormData()
    form.append('file', new File(['hello'], 'policy.txt', { type: 'text/plain' }))
    await request('/documents', { method: 'POST', form }, deps())
    expect(type).toMatch(/^multipart\/form-data; boundary=/)
    expect(fileText).toBe('hello') // (jsdom drops the file name in transit, so only content is checked)
  })
})
