import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, LogOut, MoreHorizontal, X } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { useNotifications } from '../context/useNotifications'
import { ROLE_LABELS } from '../data/mockUsers'
import { NAVIGATION_BY_ROLE } from '../data/navigationConfig'
import { Logo } from '../components/Logo'
import { ThemeToggle } from '../components/ThemeToggle'
import { NotificationPanel } from '../components/ui/NotificationPanel'
import { ConfirmDialog } from '../components/ui/Modal'

export function AppLayout() {
  const { user, signOut, isPreviewMode } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const location = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false)

  if (!user) return null

  const navItems = (NAVIGATION_BY_ROLE[user.role] || []).map((item) =>
    item.label === 'Notifications' ? { ...item, badge: unreadCount || undefined } : item
  )
  const mobilePrimaryItems = navItems.filter((item) => item.mobilePrimary)
  const mobileOverflowItems = navItems.filter((item) => !item.mobilePrimary)
  const hasDesktopOverflow = navItems.length > 8
  const desktopPrimaryItems = hasDesktopOverflow
    ? navItems.filter((item) => item.desktopPrimary !== false)
    : navItems
  const desktopOverflowItems = hasDesktopOverflow
    ? navItems.filter((item) => item.desktopPrimary === false)
    : []
  const activeItem = navItems.find((item) =>
    location.pathname.startsWith(item.path)
  )

  const handleSignOut = async () => {
    setMoreOpen(false)
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#172033] transition-colors duration-200 dark:bg-[#1A182B] dark:text-[#F1F0F9]">
      {/* Clean Top Header */}
      <header className="dz-nav sticky top-0 z-30 border-b shadow-xs">
        <div className="h-[2.5px] w-full overflow-hidden">
          <div key={location.pathname} className="dz-color-line h-full w-full" />
        </div>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Brand + Page Title */}
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Logo compact />
            <div className="hidden h-6 w-px bg-[#E5EAF2] sm:block dark:bg-[#353254]" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate font-display text-sm font-bold tracking-tight text-[#172033] sm:text-base dark:text-[#F1F0F9]">
                  {activeItem?.label || 'Dashboard'}
                </h1>
                {isPreviewMode && (
                  <span className="hidden rounded-full bg-[#7C5DFA]/12 px-2 py-0.5 text-[10px] font-semibold text-[#7C5DFA] ring-1 ring-[#7C5DFA]/25 sm:inline-flex dark:bg-[#7C5DFA]/20 dark:text-[#B49EFF] dark:ring-[#7C5DFA]/35">
                    Preview
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] font-medium text-slate-500 dark:text-[#9A96B8]">
                Dizoora · {ROLE_LABELS[user.role]}
              </p>
            </div>
          </div>

          {/* Right: Theme Switcher, Notifications, User Profile, Sign Out */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Open notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5EAF2] bg-white text-slate-600 transition-colors hover:border-[#7C5DFA]/50 hover:text-[#7C5DFA] active:scale-95 dark:border-[#353254] dark:bg-[#24223B] dark:text-[#F1F0F9] dark:hover:border-[#7C5DFA] dark:hover:text-[#20E370]"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E84393] px-1 text-[9px] font-bold text-white ring-2 ring-white dark:ring-[#161426]">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="hidden items-center gap-2.5 rounded-xl border border-[#E5EAF2] bg-[#F5F7FB] px-2.5 py-1.5 sm:flex dark:border-[#353254] dark:bg-[#24223B]">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7C5DFA] text-[11px] font-bold text-white">
                {user.avatarInitials}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                  {user.name}
                </p>
                <p className="text-[10px] font-medium text-slate-500 dark:text-[#9A96B8]">
                  {ROLE_LABELS[user.role]}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSignOutConfirmOpen(true)}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5EAF2] bg-white text-slate-600 transition-colors hover:border-rose-300 hover:text-rose-600 active:scale-95 dark:border-[#353254] dark:bg-[#24223B] dark:text-[#F1F0F9] dark:hover:border-rose-500/50 dark:hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl px-3.5 pt-4 pb-28 sm:px-6 sm:pt-6 sm:pb-28">
        <div key={location.pathname} className="dz-page-enter">
          <Outlet />
        </div>
      </main>

      {/* Fixed Horizontal Bottom Navigation Bar (Desktop & Mobile) */}
      <nav
        aria-label="Primary Bottom Navigation"
        className="dz-nav pb-safe fixed inset-x-0 bottom-0 z-40 border-t shadow-[0_-6px_24px_-6px_rgba(16,22,49,0.12)] dark:shadow-[0_-8px_28px_-6px_rgba(7,10,24,0.65)]"
      >
        {/* Desktop / Tablet Full Horizontal Bar */}
        <div className="mx-auto hidden max-w-6xl items-center justify-center gap-1.5 px-4 py-2 md:flex">
          {desktopPrimaryItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `relative flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-[#7C5DFA] text-white shadow-sm shadow-[#7C5DFA]/30'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#172033] dark:text-[#9A96B8] dark:hover:bg-[#24223B] dark:hover:text-[#F1F0F9]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{item.label}</span>
                {item.badge ? (
                  <span className="rounded-full bg-[#20BFAF] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#101631]">
                    {item.badge}
                  </span>
                ) : null}
              </NavLink>
            )
          })}

          {desktopOverflowItems.length > 0 && (
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-150 ${
                moreOpen
                  ? 'bg-[#7C5DFA] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#172033] dark:text-[#9A96B8] dark:hover:bg-[#24223B] dark:hover:text-[#F1F0F9]'
              }`}
            >
              <MoreHorizontal className="h-4 w-4 shrink-0" />
              <span>More</span>
            </button>
          )}
        </div>

        {/* Mobile Compact Horizontal Bar */}
        <div className="mx-auto flex max-w-lg items-center justify-around px-1 pt-1.5 pb-1 md:hidden">
          {mobilePrimaryItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold transition-colors ${
                    isActive
                      ? 'text-[#625CEB] dark:text-[#8E89F5]'
                      : 'text-slate-500 hover:text-slate-800 dark:text-[#929DBB] dark:hover:text-[#E8ECF8]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={`relative flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                        isActive ? 'bg-[#625CEB] text-white shadow-xs' : ''
                      }`}
                    >
                      <Icon className="h-[17px] w-[17px]" />
                      {item.badge ? (
                        <span className="absolute -top-0.5 right-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#20BFAF] px-1 text-[9px] font-bold text-[#101631]">
                          {item.badge}
                        </span>
                      ) : null}
                    </div>
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}

          {mobileOverflowItems.length > 0 && (
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold transition-colors ${
                moreOpen
                  ? 'text-[#625CEB] dark:text-[#8E89F5]'
                  : 'text-slate-500 dark:text-[#929DBB]'
              }`}
            >
              <div className="flex h-7 w-11 items-center justify-center rounded-full">
                <MoreHorizontal className="h-[17px] w-[17px]" />
              </div>
              <span>More</span>
            </button>
          )}
        </div>
      </nav>

      {/* Overflow Sheet (Mobile + Desktop when >8 items) */}
      {moreOpen && (mobileOverflowItems.length > 0 || desktopOverflowItems.length > 0) && (
        <div className="fixed inset-0 z-50">
          <div
            className="dz-fade-in absolute inset-0 bg-[#101631]/70 backdrop-blur-xs"
            onClick={() => setMoreOpen(false)}
          />
          <div className="dz-card dz-slide-up pb-safe absolute inset-x-0 bottom-0 mx-auto max-w-2xl rounded-t-3xl p-4 shadow-2xl sm:p-5">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 dark:bg-[#354064]" />
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="font-display text-sm font-bold text-[#172033] dark:text-[#E8ECF8]">
                  More Navigation
                </p>
                <p className="text-xs font-medium text-[#625CEB] dark:text-[#20BFAF]">
                  {ROLE_LABELS[user.role]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="rounded-full bg-slate-100 p-1.5 text-slate-600 dark:bg-[#303B60] dark:text-[#E8ECF8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {(desktopOverflowItems.length > 0 && window.innerWidth >= 768
                ? desktopOverflowItems
                : mobileOverflowItems
              ).map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMoreOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-2xl border px-3.5 py-3 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'border-[#625CEB]/50 bg-[#625CEB]/15 text-[#625CEB] dark:text-[#E8ECF8]'
                          : 'border-[#E5EAF2] bg-[#F5F7FB] text-[#172033] dark:border-[#354064] dark:bg-[#303B60] dark:text-[#E8ECF8]'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#625CEB] dark:text-[#20BFAF]" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span className="rounded-full bg-[#20BFAF] px-1.5 py-0.5 text-[10px] font-bold text-[#101631]">
                        {item.badge}
                      </span>
                    ) : null}
                  </NavLink>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Notification Slide-Over Panel */}
      <NotificationPanel open={notifOpen} onClose={() => setNotifOpen(false)} />

      {/* Sign Out Confirmation Dialog */}
      <ConfirmDialog
        open={signOutConfirmOpen}
        onClose={() => setSignOutConfirmOpen(false)}
        onConfirm={handleSignOut}
        title="Sign out of Dizoora?"
        message="You will be returned to the sign-in screen. Your theme preference will remain saved."
        confirmLabel="Sign out"
        variant="danger"
      />
    </div>
  )
}
