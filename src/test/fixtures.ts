import type { CheckResult, Claim, Evidence, Label } from '../lib/types'

export function evidence(rank: number, page: number | null, e: number, n: number, c: number): Evidence {
  return {
    rank,
    chunk_text: `Passage ${rank} text.`,
    page,
    start_char: 0,
    end_char: 10,
    similarity: 0.8,
    nli: { entailment: e, neutral: n, contradiction: c },
  }
}

export function claim(index: number, text: string, start: number, label: Label, confidence: number, ev?: Evidence[]): Claim {
  return {
    index,
    text,
    start_char: start,
    end_char: start + Array.from(text).length,
    label,
    confidence,
    evidence: ev ?? [evidence(1, 4, 0.1, 0.2, 0.7)],
  }
}

const A = 'You can carry over 10 days.'
const B = 'Days expire in March.'
export const CHECK: CheckResult = {
  id: 'c1',
  document_id: 'd1',
  document_name: 'Leave Policy.pdf',
  question: 'How many days carry over?',
  answer: `${A} ${B}`,
  grounded_score: 50,
  counts: { supported: 1, contradicted: 1, not_found: 0 },
  created_at: '2026-11-25T10:00:00Z',
  settings: { top_k: 3, entail_threshold: 0.5, contra_threshold: 0.5, embed_model: 'm', nli_model: 'n' },
  latency_ms: 1200,
  claims: [
    claim(0, A, 0, 'contradicted', 0.94, [evidence(2, null, 0.1, 0.3, 0.6), evidence(1, 4, 0.02, 0.04, 0.94)]),
    claim(1, B, A.length + 1, 'supported', 0.91, [evidence(1, 4, 0.91, 0.07, 0.02)]),
  ],
}
