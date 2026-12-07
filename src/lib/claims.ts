import type { CheckResult } from './types'

/** The first claim that is not supported is the interesting one; fall back to claim 1. */
export function defaultClaim(result: Pick<CheckResult, 'claims'>): number | null {
  const first = result.claims.find((c) => c.label !== 'supported') ?? result.claims[0]
  return first ? first.index : null
}
