// Mirrors docs/SPEC.md section 5. Keep in EXACT sync with the SPEC (and the backend).

export type DocumentSummary = {
  id: string
  name: string
  source_type: 'pdf' | 'txt'
  page_count: number | null
  char_count: number
  created_at: string
  updated_at: string
}

export type Document = DocumentSummary & { content: string }

export type Label = 'supported' | 'contradicted' | 'not_found'

export type Evidence = {
  rank: number // 1 = most similar
  chunk_text: string
  page: number | null
  start_char: number // offsets into document content
  end_char: number
  similarity: number // cosine, 0..1
  nli: { entailment: number; neutral: number; contradiction: number }
}

export type Claim = {
  index: number
  text: string
  start_char: number // offsets into the answer, for highlighting
  end_char: number
  label: Label
  confidence: number // 0..1
  evidence: Evidence[] // length top_k, sorted by rank
}

export type CheckSummary = {
  id: string
  document_id: string | null
  document_name: string
  question: string | null
  answer_preview: string // first 160 chars
  grounded_score: number // 0..100
  counts: { supported: number; contradicted: number; not_found: number }
  created_at: string
}

export type CheckResult = Omit<CheckSummary, 'answer_preview'> & {
  answer: string
  claims: Claim[]
  settings: {
    top_k: number
    entail_threshold: number
    contra_threshold: number
    embed_model: string
    nli_model: string
  }
  latency_ms: number
}

// Request bodies and list envelopes
export type CreateCheckRequest = {
  // exactly one of document_id / document_text
  document_id?: string
  document_text?: string
  question?: string
  answer: string
  top_k?: number // 1-5, default 3
}

export type DocumentList = { items: DocumentSummary[] }
export type CheckList = { items: CheckSummary[]; total: number }

// Error format of every non-2xx response, and the codes in SPEC section 5.
export type ErrorCode =
  | 'unauthorized'
  | 'not_found'
  | 'file_too_large'
  | 'unsupported_file_type'
  | 'document_unreadable'
  | 'document_too_long'
  | 'answer_too_long'
  | 'validation_error'
  | 'internal_error'
