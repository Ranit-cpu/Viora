
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, LogOut, Menu, Settings } from 'lucide-react'
import { Avatar } from '../common/Avatar'
import { NAV_ITEMS } from './navItems'
import { useAuth } from '../../context/AuthContext'

export function TopBar({
  onOpenMobile,
}: {
  onOpenMobile: () => void
}) {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  const ref = useRef<HTMLDivElement>(null)

  const title =
    NAV_ITEMS.find((n) =>
      n.end ? pathname === n.to : pathname.startsWith(n.to)
    )?.label ?? 'Viora'

  const display = user?.name ?? user?.email ?? 'Account'

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-line/80 bg-white/90 px-4 backdrop-blur-xl sm:px-8">

      {/* Page heading */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="rounded-xl border border-line p-2 text-muted transition hover:bg-brand-tint hover:text-brand lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={19} />
        </button>

        <div>
          <p className="hidden text-[10px] font-semibold text-muted sm:block">
            Workspace / {title}
          </p>

          <h1 className="text-lg font-extrabold tracking-tight text-ink sm:text-xl">
            {title}
          </h1>
        </div>
      </div>

      {/* User profile */}
      <div className="relative" ref={ref}>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={open}
          className="flex items-center gap-2.5 rounded-xl border border-transparent px-2 py-1.5 transition hover:border-line hover:bg-canvas"
        >
          <Avatar label={display} size={34} />

          <div className="hidden text-left sm:block">
            <p className="max-w-[150px] truncate text-sm font-bold text-ink">
              {display}
            </p>

            <p className="text-[10px] text-muted">
              Personal workspace
            </p>
          </div>

          <ChevronDown
            size={16}
            className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {open && (
          <div
            role="menu"
            className="card absolute right-0 mt-3 w-56 rounded-2xl p-2 shadow-elevated"
          >
            <div className="border-b border-line px-3 py-3">
              <p className="truncate text-sm font-bold text-ink">
                {display}
              </p>

              <p className="truncate text-xs text-muted">
                {user?.email}
              </p>
            </div>

            <Link
              role="menuitem"
              to="/settings"
              className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-tint hover:text-brand"
            >
              <Settings size={17} />
              Settings
            </Link>

            <button
              role="menuitem"
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-danger transition hover:bg-danger/10"
            >
              <LogOut size={17} />
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
