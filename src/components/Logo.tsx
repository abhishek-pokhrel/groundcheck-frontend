export default function Logo({ size = 24 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2.5 text-ink">
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="5" fill="#111827" />
        <path d="M7 12.3l3.2 3.1L17 8.6" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[17px] font-bold tracking-tight">GroundCheck</span>
    </span>
  )
}
