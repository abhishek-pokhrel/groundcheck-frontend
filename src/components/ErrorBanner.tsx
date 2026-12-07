/** Shows an error message verbatim (the API's messages are written for users). */
export default function ErrorBanner({ message }: { message: string | null | undefined }) {
  if (!message) return null
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-btn border border-contradicted/30 bg-contradicted-bg px-3.5 py-3 text-sm leading-relaxed text-contradicted"
    >
      <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="mt-0.5 flex-none">
        <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span>{message}</span>
    </div>
  )
}
