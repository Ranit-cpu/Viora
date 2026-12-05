
import { NavLink } from 'react-router-dom'
import { ChevronsLeft, ChevronsRight, LogOut, X } from 'lucide-react'
import { Logo } from '../common/Logo'
import { Avatar } from '../common/Avatar'
import { NAV_ITEMS } from './navItems'
import { useAuth } from '../../context/AuthContext'

interface Props {
  collapsed: boolean
  onToggle: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onCloseMobile,
}: Props) {
  const { user, logout } = useAuth()
  const display = user?.name ?? user?.email ?? 'Account'

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-plum/30 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-line/80 bg-white transition-all duration-300
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 ${collapsed ? 'lg:w-[84px]' : 'lg:w-[264px]'}`}
      >
        {/* Brand */}
        <div
          className={`flex h-[76px] shrink-0 items-center justify-between border-b border-line/70 px-5 ${
            collapsed ? 'lg:justify-center lg:px-2' : ''
          }`}
        >
          {collapsed ? (
            <>
              <span className="hidden lg:block">
                <Logo iconOnly />
              </span>
              <span className="lg:hidden">
                <Logo />
              </span>
            </>
          ) : (
            <Logo />
          )}

          <button
            onClick={onCloseMobile}
            className="rounded-xl p-2 text-muted transition hover:bg-canvas lg:hidden"
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          {!collapsed && (
            <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted/70">
              Workspace
            </p>
          )}

          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onCloseMobile}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200
                ${
                  isActive
                    ? 'bg-brand-tint text-brand shadow-sm'
                    : 'text-muted hover:bg-canvas hover:text-ink'
                }
                ${collapsed ? 'lg:justify-center lg:px-2' : ''}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-brand" />
                  )}

                  <Icon
                    size={19}
                    strokeWidth={isActive ? 2.4 : 1.9}
                    className="shrink-0"
                  />

                  <span className={collapsed ? 'lg:hidden' : ''}>
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Account */}
        <div className="shrink-0 border-t border-line/80 p-3">
          <div
            className={`mb-2 flex items-center gap-3 rounded-xl bg-canvas/80 p-3 ${
              collapsed ? 'lg:justify-center lg:px-1' : ''
            }`}
          >
            <Avatar label={display} />

            <div className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
              <p className="truncate text-sm font-bold text-ink">
                {display}
              </p>

              {user?.name && user.email && (
                <p className="truncate text-xs text-muted">
                  {user.email}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={logout}
            title={collapsed ? 'Log out' : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted transition hover:bg-danger/10 hover:text-danger ${
              collapsed ? 'lg:justify-center lg:px-2' : ''
            }`}
          >
            <LogOut size={19} />
            <span className={collapsed ? 'lg:hidden' : ''}>
              Log out
            </span>
          </button>

          <button
            onClick={onToggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="mt-1 hidden w-full items-center justify-center rounded-xl py-2.5 text-muted transition hover:bg-canvas hover:text-brand lg:flex"
          >
            {collapsed ? (
              <ChevronsRight size={18} />
            ) : (
              <ChevronsLeft size={18} />
            )}
          </button>
        </div>
      </aside>
    </>
  )
}