import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react'
import { BRAND, PRIMARY_NAV_LINKS } from '../../data/navigation'
import { useAuth } from '../../hooks/useAuth'
import { useLockBodyScroll, useScrolled } from '../../hooks/useScrollState'
import { useStore } from '../../hooks/useStore'
import { BrandLogo } from '../common/BrandLogo'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]
const ANNOUNCEMENT_INTERVAL_MS = 3500

const ANNOUNCEMENT_ITEMS = [
  {
    id: 'collection',
    text: BRAND.announcement,
    to: '/collections',
  },
  {
    id: 'explore-3d-home',
    text: 'EXPLORE 3D HOME — STEP INSIDE YOUR DREAM SPACE →',
    to: '/explore-home',
  },
]

export function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isScrolled = useScrolled(24)
  const {
    cartCount,
    wishlistCount,
    isSearchOpen,
    toggleSearch,
    closeSearch,
    isMobileMenuOpen,
    openMobileMenu,
    closeMobileMenu,
  } = useStore()

  const { user, isAuthenticated, isLoading: isAuthLoading, logout } = useAuth()
  const firstName = user?.fullName?.split(' ')[0] || ''

  const [searchQuery, setSearchQuery] = useState('')
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false)
  const [announcementIndex, setAnnouncementIndex] = useState(0)
  const [isAnnouncementPaused, setIsAnnouncementPaused] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const searchInputRef = useRef(null)
  const accountMenuRef = useRef(null)

  useEffect(() => {
    if (isAnnouncementPaused || ANNOUNCEMENT_ITEMS.length <= 1) return undefined
    const timer = window.setInterval(() => {
      setAnnouncementIndex((prev) => (prev + 1) % ANNOUNCEMENT_ITEMS.length)
    }, ANNOUNCEMENT_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [isAnnouncementPaused])

  const activeAnnouncement = ANNOUNCEMENT_ITEMS[announcementIndex]

  useLockBodyScroll(isMobileMenuOpen)

  useEffect(() => {
    closeMobileMenu()
    closeSearch()
    setIsAccountMenuOpen(false)
  }, [pathname, closeMobileMenu, closeSearch])

  useEffect(() => {
    if (!isAccountMenuOpen) return
    const handleOutsideClick = (event) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setIsAccountMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [isAccountMenuOpen])

  useEffect(() => {
    if (isSearchOpen) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 120)
      return () => clearTimeout(timer)
    }
  }, [isSearchOpen])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeSearch()
        closeMobileMenu()
        setIsAccountMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [closeSearch, closeMobileMenu])

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const trimmed = searchQuery.trim()
    closeSearch()
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/shop')
    }
  }

  const handleLogout = async () => {
    setIsAccountMenuOpen(false)
    closeMobileMenu()
    await logout()
    navigate('/')
  }

  return (
    <>
      {/* Section 1: Slim Deep Walnut Vertically Rotating Announcement Bar */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
        onMouseEnter={() => setIsAnnouncementPaused(true)}
        onMouseLeave={() => setIsAnnouncementPaused(false)}
        onFocus={() => setIsAnnouncementPaused(true)}
        onBlur={() => setIsAnnouncementPaused(false)}
        className="overflow-hidden bg-deep-walnut text-cream"
      >
        <Container className="relative flex h-[34px] items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeAnnouncement.id}
              initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.15 : 0.42, ease: EDITORIAL_EASE }}
              className="flex w-full items-center justify-center"
            >
              <Link
                to={activeAnnouncement.to}
                className="truncate text-center font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-cream/95 transition-opacity duration-300 hover:opacity-80 sm:text-[10.5px]"
              >
                {activeAnnouncement.text}
              </Link>
            </motion.div>
          </AnimatePresence>
        </Container>
      </motion.div>

      {/* Section 2: Sticky Minimal Navigation Bar */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled || isSearchOpen
            ? 'border-b border-charcoal/14 bg-cream/98 shadow-[0_6px_24px_rgba(41,37,31,0.05)]'
            : 'border-b border-charcoal/10 bg-cream'
        }`}
      >
        <Container className="relative flex h-[74px] items-center justify-between lg:h-[84px]">
          {/* Mobile / Tablet Menu Button */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={openMobileMenu}
              aria-label="Open navigation menu"
              aria-expanded={isMobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-start text-charcoal transition-colors hover:text-walnut"
            >
              <Menu className="h-[21px] w-[21px]" strokeWidth={1.35} />
            </button>
          </div>

          {/* Brand Wordmark */}
          <div className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0">
            <BrandLogo className="items-center lg:items-start" />
          </div>

          {/* Desktop Center Navigation */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-5 lg:flex xl:gap-9"
          >
            {PRIMARY_NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `link-editorial whitespace-nowrap py-1 font-sans text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-300 xl:text-[11.5px] xl:tracking-[0.18em] ${
                    isActive
                      ? 'text-deep-walnut'
                      : 'text-charcoal/85 hover:text-deep-walnut'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={toggleSearch}
              aria-label={isSearchOpen ? 'Close search' : 'Open search'}
              aria-expanded={isSearchOpen}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-charcoal transition-colors duration-300 hover:text-walnut"
            >
              {isSearchOpen ? (
                <X className="h-[19px] w-[19px]" strokeWidth={1.35} />
              ) : (
                <Search className="h-[19px] w-[19px]" strokeWidth={1.35} />
              )}
            </button>

            {/* Account Dropdown Trigger */}
            <div ref={accountMenuRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setIsAccountMenuOpen((prev) => !prev)}
                aria-label={isAuthenticated ? `Account menu for ${firstName}` : 'Sign in or create account'}
                aria-expanded={isAccountMenuOpen}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 px-1 text-charcoal transition-colors duration-300 hover:text-walnut"
              >
                <User className="h-[19px] w-[19px]" strokeWidth={1.35} />
                {isAuthenticated && (
                  <>
                    <span className="hidden max-w-[92px] truncate font-sans text-[11.5px] font-medium tracking-[0.06em] xl:inline">
                      {firstName}
                    </span>
                    <ChevronDown
                      className={`hidden h-3 w-3 opacity-60 transition-transform duration-200 xl:inline ${
                        isAccountMenuOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={1.5}
                    />
                  </>
                )}
              </button>

              <AnimatePresence>
                {isAccountMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    className="absolute right-0 top-full z-50 mt-2.5 w-52 border border-charcoal/14 bg-cream py-2 shadow-[0_14px_34px_rgba(41,37,31,0.1)]"
                  >
                    {isAuthenticated ? (
                      <>
                        <div className="border-b border-charcoal/10 px-4 py-2.5">
                          <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-walnut">
                            Signed in as
                          </p>
                          <p className="mt-0.5 truncate font-serif text-lg text-charcoal">
                            {firstName}
                          </p>
                        </div>
                        <Link
                          to="/account"
                          className="flex items-center gap-2.5 px-4 py-2.5 font-sans text-[12px] text-charcoal/85 transition-colors hover:bg-beige/45 hover:text-deep-walnut"
                        >
                          <User className="h-3.5 w-3.5" strokeWidth={1.45} />
                          <span>My Account</span>
                        </Link>
                        <Link
                          to="/account?tab=orders"
                          className="flex items-center gap-2.5 px-4 py-2.5 font-sans text-[12px] text-charcoal/85 transition-colors hover:bg-beige/45 hover:text-deep-walnut"
                        >
                          <Package className="h-3.5 w-3.5" strokeWidth={1.45} />
                          <span>My Orders</span>
                        </Link>
                        <Link
                          to="/account?tab=wishlist"
                          className="flex items-center gap-2.5 px-4 py-2.5 font-sans text-[12px] text-charcoal/85 transition-colors hover:bg-beige/45 hover:text-deep-walnut"
                        >
                          <Heart className="h-3.5 w-3.5" strokeWidth={1.45} />
                          <span>Wishlist</span>
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full cursor-pointer items-center gap-2.5 border-t border-charcoal/10 px-4 py-2.5 text-left font-sans text-[12px] text-deep-walnut transition-colors hover:bg-beige/45"
                        >
                          <LogOut className="h-3.5 w-3.5" strokeWidth={1.45} />
                          <span>Logout</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/login"
                          className="block px-4 py-2.5 font-sans text-[12px] font-medium text-charcoal transition-colors hover:bg-beige/45 hover:text-deep-walnut"
                        >
                          Sign In
                        </Link>
                        <Link
                          to="/signup"
                          className="block border-t border-charcoal/10 px-4 py-2.5 font-sans text-[12px] text-charcoal/80 transition-colors hover:bg-beige/45 hover:text-deep-walnut"
                        >
                          Create Account
                        </Link>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {!isAuthLoading && !isAuthenticated && (
              <Link
                to="/wishlist"
                aria-label={`Wishlist (${wishlistCount} saved)`}
                className="relative hidden h-9 w-9 items-center justify-center text-charcoal transition-colors duration-300 hover:text-walnut sm:inline-flex"
              >
                <Heart className="h-[19px] w-[19px]" strokeWidth={1.35} />
                {wishlistCount > 0 && (
                  <motion.span
                    key={wishlistCount}
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute right-0 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-walnut px-1 font-sans text-[9px] font-medium text-cream"
                  >
                    {wishlistCount}
                  </motion.span>
                )}
              </Link>
            )}

            <Link
              to="/cart"
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative inline-flex h-9 w-9 items-center justify-center text-charcoal transition-colors duration-300 hover:text-walnut"
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.35} />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute right-0 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-deep-walnut px-1 font-sans text-[9px] font-medium text-cream"
                >
                  {cartCount}
                </motion.span>
              )}
            </Link>
          </div>
        </Container>

        {/* Expandable Search Bar */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              key="search-bar"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className="border-t border-charcoal/10 bg-cream"
            >
              <Container className="py-6">
                <form
                  onSubmit={handleSearchSubmit}
                  className="mx-auto flex max-w-2xl items-center gap-4 border-b border-charcoal/25 pb-3 transition-colors focus-within:border-deep-walnut"
                >
                  <Search
                    className="h-[18px] w-[18px] shrink-0 text-charcoal/55"
                    strokeWidth={1.35}
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search sofas, dining tables, lamps..."
                    aria-label="Search catalog"
                    className="w-full bg-transparent font-serif text-xl text-charcoal placeholder:text-charcoal/45 focus:outline-none sm:text-2xl"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="cursor-pointer font-sans text-[11px] uppercase tracking-[0.18em] text-charcoal/60 transition-colors hover:text-charcoal"
                    >
                      Clear
                    </button>
                  )}
                </form>
                <p className="mx-auto mt-3 max-w-2xl font-sans text-[11.5px] tracking-[0.04em] text-charcoal/55">
                  Try searching for Arlo, Forma, walnut, or travertine.
                </p>
              </Container>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile / Tablet Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              onClick={closeMobileMenu}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="fixed inset-0 bg-charcoal/35"
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
              className="relative flex h-full w-full max-w-[360px] flex-col justify-between bg-cream px-7 py-7 shadow-[0_12px_40px_rgba(41,37,31,0.16)]"
            >
              <div>
                <div className="flex items-center justify-between border-b border-charcoal/12 pb-6">
                  <BrandLogo showSubtitle />
                  <button
                    type="button"
                    onClick={closeMobileMenu}
                    aria-label="Close navigation menu"
                    className="inline-flex h-10 w-10 items-center justify-end text-charcoal transition-colors hover:text-walnut"
                  >
                    <X className="h-[21px] w-[21px]" strokeWidth={1.35} />
                  </button>
                </div>

                <nav aria-label="Mobile" className="mt-8 flex flex-col">
                  {PRIMARY_NAV_LINKS.map((link, index) => (
                    <motion.div
                      key={link.to}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.35,
                        delay: 0.05 + index * 0.04,
                        ease: EDITORIAL_EASE,
                      }}
                    >
                      <NavLink
                        to={link.to}
                        end={link.to === '/'}
                        className={({ isActive }) =>
                          `flex items-center justify-between border-b border-charcoal/10 py-4 font-serif text-[1.75rem] font-normal tracking-[0.02em] transition-colors ${
                            isActive
                              ? 'text-deep-walnut'
                              : 'text-charcoal hover:text-walnut'
                          }`
                        }
                      >
                        <span>{link.label}</span>
                      </NavLink>
                    </motion.div>
                  ))}
                </nav>

                <div className="mt-8 flex flex-col gap-3.5">
                  {!isAuthLoading && !isAuthenticated && (
                    <Link
                      to="/wishlist"
                      className="inline-flex items-center gap-3 font-sans text-[12px] uppercase tracking-[0.18em] text-charcoal/80 transition-colors hover:text-deep-walnut"
                    >
                      <Heart className="h-4 w-4" strokeWidth={1.35} />
                      <span>Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ''}</span>
                    </Link>
                  )}

                  {isAuthenticated ? (
                    <>
                      <Link
                        to="/account"
                        className="inline-flex items-center gap-3 font-sans text-[12px] uppercase tracking-[0.18em] text-charcoal/80 transition-colors hover:text-deep-walnut"
                      >
                        <User className="h-4 w-4" strokeWidth={1.35} />
                        <span>My Account ({firstName})</span>
                      </Link>
                      <Link
                        to="/account?tab=orders"
                        className="inline-flex items-center gap-3 font-sans text-[12px] uppercase tracking-[0.18em] text-charcoal/80 transition-colors hover:text-deep-walnut"
                      >
                        <Package className="h-4 w-4" strokeWidth={1.35} />
                        <span>My Orders</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex w-fit cursor-pointer items-center gap-3 font-sans text-[12px] uppercase tracking-[0.18em] text-deep-walnut transition-colors hover:text-charcoal"
                      >
                        <LogOut className="h-4 w-4" strokeWidth={1.35} />
                        <span>Logout</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="inline-flex items-center gap-3 font-sans text-[12px] uppercase tracking-[0.18em] text-charcoal/80 transition-colors hover:text-deep-walnut"
                      >
                        <User className="h-4 w-4" strokeWidth={1.35} />
                        <span>Sign In</span>
                      </Link>
                      <Link
                        to="/signup"
                        className="inline-flex items-center gap-3 font-sans text-[12px] uppercase tracking-[0.18em] text-deep-walnut transition-colors hover:text-charcoal"
                      >
                        <span>Create Account</span>
                      </Link>
                    </>
                  )}
                </div>
              </div>

              <div className="border-t border-charcoal/12 pt-5">
                <p className="font-serif text-base italic text-deep-walnut">
                  {BRAND.tagline}
                </p>
                <p className="mt-2 font-sans text-[11px] tracking-[0.06em] text-charcoal/60">
                  {BRAND.email}
                </p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
