import { NavLink } from 'react-router-dom'

const icons = {
  plus: <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />,
  folder: <path d="M2.5 3.5h4l1.5 1.5h5.5v7.5h-11z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />,
  clock: (
    <>
      <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 5v3.2l2 1.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
}

const items = [
  { to: '/checks/new', label: 'New check', icon: icons.plus },
  { to: '/documents', label: 'Library', icon: icons.folder },
  { to: '/history', label: 'History', icon: icons.clock },
]

/** The three main destinations. NavLink sets aria-current="page" on the active one. */
export default function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex min-h-10 items-center gap-2.5 rounded-btn px-3 py-2.5 text-sm font-medium no-underline hover:bg-line hover:text-ink ${
              isActive ? 'bg-surface text-ink shadow-[0_0_0_1px_var(--color-line)]' : 'text-text'
            }`
          }
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            {item.icon}
          </svg>
          {item.label}
        </NavLink>
      ))}
    </>
  )
}
