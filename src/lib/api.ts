import { getAccessToken } from './supabase'
import type {
  CheckList,
  CheckResult,
  CreateCheckRequest,
  Document,
  DocumentList,
  DocumentSummary,
} from './types'

/** An error from the backend (SPEC error format) or from the network. `message` is user-ready. */
export class ApiError extends Error {
  readonly code: string
  readonly status: number

  constructor(code: string, message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

export type ApiDeps = {
  baseUrl: string
  getToken: () => Promise<string | null>
  fetch: typeof fetch
}

const defaultDeps = (): ApiDeps => ({
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000',
  getToken: getAccessToken,
  fetch: (...args) => fetch(...args),
})

async function toApiError(res: Response): Promise<ApiError> {
  try {
    const body = await res.json()
    const e = body?.error
    if (e && typeof e.code === 'string' && typeof e.message === 'string') {
      return new ApiError(e.code, e.message, res.status)
    }
  } catch {
    // not JSON (for example a gateway error page): fall through
  }
  return new ApiError('internal_error', 'Something went wrong on our side. Please try again.', res.status)
}

export async function request<T>(
  path: string,
  init: Omit<RequestInit, 'body'> & { json?: unknown; form?: FormData } = {},
  deps: ApiDeps = defaultDeps(),
): Promise<T> {
  const token = await deps.getToken()
  if (!token) throw new ApiError('unauthorized', 'Please log in again.', 401)

  const { json, form, headers, ...rest } = init
  const h = new Headers(headers)
  h.set('Authorization', `Bearer ${token}`)
  let body: BodyInit | undefined
  if (form) {
    body = form // the browser sets the multipart boundary itself
  } else if (json !== undefined) {
    h.set('Content-Type', 'application/json')
    body = JSON.stringify(json)
  }

  let res: Response
  try {
    res = await deps.fetch(`${deps.baseUrl.replace(/\/$/, '')}/v1${path}`, { ...rest, headers: h, body })
  } catch (e) {
    // (name check, not instanceof: the DOMException class differs between realms, e.g. in jsdom)
    if (e instanceof Error && e.name === 'AbortError') {
      throw new ApiError('aborted', 'Cancelled.', 0)
    }
    throw new ApiError('network_error', "We can't reach the server. Check your connection and try again.", 0)
  }
  if (!res.ok) throw await toApiError(res)
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

// Typed endpoints (SPEC section 5)
export const api = {
  documents: {
    list: () => request<DocumentList>('/documents'),
    get: (id: string) => request<Document>(`/documents/${id}`),
    upload: (file: File, name?: string) => {
      const form = new FormData()
      form.append('file', file)
      if (name) form.append('name', name)
      return request<Document>('/documents', { method: 'POST', form })
    },
    rename: (id: string, name: string) =>
      request<DocumentSummary>(`/documents/${id}`, { method: 'PATCH', json: { name } }),
    remove: (id: string) => request<void>(`/documents/${id}`, { method: 'DELETE' }),
  },
  checks: {
    create: (body: CreateCheckRequest, signal?: AbortSignal) =>
      request<CheckResult>('/checks', { method: 'POST', json: body, signal }),
    list: (limit = 20, offset = 0) => request<CheckList>(`/checks?limit=${limit}&offset=${offset}`),
    get: (id: string) => request<CheckResult>(`/checks/${id}`),
    remove: (id: string) => request<void>(`/checks/${id}`, { method: 'DELETE' }),
  },
}
