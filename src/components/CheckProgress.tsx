import { useEffect, useState } from 'react'

/**
 * Shown only while a check runs. The server reports no progress, so this is an indeterminate bar.
 * After `slowAfterMs` it explains the wait, which only happens after the service sat idle.
 */
export default function CheckProgress({ slowAfterMs = 8000 }: { slowAfterMs?: number }) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), slowAfterMs)
    return () => clearTimeout(timer)
  }, [slowAfterMs])
  return (
    <div role="status" className="flex flex-col gap-3 rounded-card border border-line bg-hover p-4">
      <div className="flex flex-col gap-0.5">
        <p className="m-0 text-sm font-semibold text-ink">Checking your answer</p>
        <p className="m-0 text-[13px] text-muted">Comparing each claim with the document.</p>
      </div>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-bar" />
      </div>
      {slow && (
        <p className="m-0 text-[13px] leading-normal text-muted">
          The checker is starting up after a quiet period. This first check can take up to a minute, and later checks
          take a few seconds.
        </p>
      )}
    </div>
  )
}
