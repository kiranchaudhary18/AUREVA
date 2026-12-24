import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronDown,
  Heart,
  LogOut,
  MapPin,
  Package,
  Settings,
  User,
} from 'lucide-react'

const ACCOUNT_TABS = [
  { key: 'profile', label: 'Profile Overview', icon: User },
  { key: 'orders', label: 'My Orders', icon: Package },
  { key: 'addresses', label: 'My Addresses', icon: MapPin },
  { key: 'wishlist', label: 'My Wishlist', icon: Heart },
  { key: 'settings', label: 'Account Settings', icon: Settings },
]

export function AccountSidebar({
  activeTab,
  onSelectTab,
  onLogout,
  counts = {},
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const currentTab =
    ACCOUNT_TABS.find((t) => t.key === activeTab) || ACCOUNT_TABS[0]
  const CurrentIcon = currentTab.icon

  const handlePick = (key) => {
    onSelectTab(key)
    setMobileOpen(false)
  }

  return (
    <aside className="lg:w-[250px] lg:shrink-0 xl:w-[265px]">
      {/* Mobile Collapsible Dropdown */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="flex w-full cursor-pointer items-center justify-between border border-charcoal/18 bg-beige/40 px-4 py-3.5 text-left"
        >
          <span className="flex items-center gap-3 font-sans text-[11.5px] font-medium uppercase tracking-[0.18em] text-charcoal">
            <CurrentIcon className="h-4 w-4 text-deep-walnut" strokeWidth={1.45} />
            <span>{currentTab.label}</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-charcoal/65 transition-transform duration-300 ${
              mobileOpen ? 'rotate-180' : ''
            }`}
            strokeWidth={1.5}
          />
        </button>

        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.nav
              aria-label="Account navigation"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-x border-b border-charcoal/14 bg-cream"
            >
              {ACCOUNT_TABS.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.key
                const count = counts[tab.key]

                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => handlePick(tab.key)}
                    className={`flex w-full cursor-pointer items-center justify-between border-b border-charcoal/10 px-4 py-3.5 font-sans text-[11.5px] font-medium uppercase tracking-[0.16em] transition-colors ${
                      isActive
                        ? 'bg-beige/50 text-deep-walnut'
                        : 'text-charcoal/78 hover:bg-beige/25'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" strokeWidth={1.4} />
                      <span>{tab.label}</span>
                    </span>
                    {typeof count === 'number' && count > 0 && (
                      <span className="text-[11px] text-walnut">{count}</span>
                    )}
                  </button>
                )
              })}

              <button
                type="button"
                onClick={onLogout}
                className="flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 font-sans text-[11.5px] font-medium uppercase tracking-[0.16em] text-deep-walnut transition-colors hover:bg-beige/30"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.4} />
                <span>Logout</span>
              </button>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop Fixed Sidebar */}
      <nav
        aria-label="Account sections"
        className="sticky top-[108px] hidden flex-col border border-charcoal/12 bg-beige/25 py-3 lg:flex"
      >
        {ACCOUNT_TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          const count = counts[tab.key]

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelectTab(tab.key)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-left font-sans text-[11.5px] font-medium uppercase tracking-[0.16em] transition-colors duration-250 ${
                isActive
                  ? 'text-deep-walnut'
                  : 'text-charcoal/75 hover:bg-beige/35 hover:text-charcoal'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="account-active-tab"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 border-l-2 border-deep-walnut bg-beige/60"
                />
              )}
              <span className="relative z-10 flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.4} />
                <span>{tab.label}</span>
              </span>
              {typeof count === 'number' && count > 0 && (
                <span className="relative z-10 font-sans text-[11px] text-walnut">
                  {count}
                </span>
              )}
            </button>
          )
        })}

        <div className="my-2 h-px bg-charcoal/10" />

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full cursor-pointer items-center gap-3 px-5 py-3.5 text-left font-sans text-[11.5px] font-medium uppercase tracking-[0.16em] text-deep-walnut transition-colors hover:bg-beige/40 hover:text-charcoal"
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.4} />
          <span>Logout</span>
        </button>
      </nav>
    </aside>
  )
}
