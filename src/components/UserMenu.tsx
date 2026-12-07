import { useAuth } from '../auth/context'

function initials(email: string): string {
  return (email.split('@')[0] ?? '?').slice(0, 2).toUpperCase()
}

/** Account card: avatar and full email on top, a log-out row along the bottom. */
export default function UserMenu() {
  const { session, signOut } = useAuth()
  const email = session?.user.email ?? ''
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="flex items-center gap-2.5 px-3 py-3">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-ink text-xs font-semibold text-white"
        >
          {initials(email)}
        </span>
        <span className="min-w-0 break-all text-[13px] font-medium leading-snug text-ink" title={email}>
          {email}
        </span>
      </div>
      <button
        type="button"
        className="flex min-h-10 w-full items-center justify-center gap-2 rounded-none border-0 border-t border-line bg-hover text-[13px] font-medium text-muted hover:bg-line hover:text-ink"
        onClick={() => void signOut()}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M6.5 3H3.5v10h3M10 5.5 12.5 8 10 10.5M12.5 8h-7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Log out
      </button>
    </div>
  )
}
