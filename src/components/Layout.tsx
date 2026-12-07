import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import Logo from './Logo'
import NavItems from './NavItems'
import UserMenu from './UserMenu'

/** Desktop: fixed left sidebar. Mobile (< 768px): top bar with a menu button. */
export default function Layout() {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="hidden w-60 flex-none flex-col gap-1 border-r border-line p-3.5 pt-5 md:sticky md:top-0 md:flex md:h-screen md:self-start md:overflow-y-auto">
        <Link to="/checks/new" className="px-3 pb-6 pt-1 no-underline" aria-label="GroundCheck home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex flex-col gap-1">
          <NavItems />
        </nav>
        <div className="mt-auto">
          <UserMenu />
        </div>
      </aside>

      <header className="border-b border-line bg-surface md:hidden">
        <div className="flex h-14 items-center justify-between pl-4 pr-1.5">
          <Link to="/checks/new" className="no-underline" aria-label="GroundCheck home">
            <Logo size={22} />
          </Link>
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="inline-flex h-11 w-11 items-center justify-center rounded-btn border-0 bg-transparent text-ink"
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3.5 6h13M3.5 10h13M3.5 14h13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {open && (
          <div id="mobile-nav" className="flex flex-col gap-1 border-t border-line p-3">
            <nav aria-label="Main" className="flex flex-col gap-1">
              <NavItems onNavigate={() => setOpen(false)} />
            </nav>
            <UserMenu />
          </div>
        )}
      </header>

      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  )
}
