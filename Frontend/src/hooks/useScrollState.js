import { useEffect, useState } from 'react'

/**
 * Returns true once window scrollY passes the provided threshold.
 */
export function useScrolled(threshold = 24) {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > threshold)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [threshold])

  return isScrolled
}

// Reference-counted global scroll lock prevents nested/overlapping modals
// (or external overlays like Razorpay Checkout) from capturing 'hidden' as
// the previous overflow value and freezing scrolling permanently.
let activeScrollLocks = 0

/**
 * Forcefully clears any stuck inline body/html scroll locks (e.g. after
 * Razorpay Checkout closes or when navigating away from a modal).
 */
export function unlockBodyScroll() {
  activeScrollLocks = 0
  if (typeof document === 'undefined') return
  document.body.style.overflow = ''
  document.body.style.paddingRight = ''
  document.documentElement.style.overflow = ''
}

/**
 * Locks document body scroll while an overlay/drawer is open.
 */
export function useLockBodyScroll(isLocked) {
  useEffect(() => {
    if (!isLocked) return undefined

    activeScrollLocks += 1
    if (activeScrollLocks === 1) {
      document.body.style.overflow = 'hidden'
    }

    return () => {
      activeScrollLocks = Math.max(0, activeScrollLocks - 1)
      if (activeScrollLocks === 0) {
        document.body.style.overflow = ''
        document.body.style.paddingRight = ''
        document.documentElement.style.overflow = ''
      }
    }
  }, [isLocked])
}
