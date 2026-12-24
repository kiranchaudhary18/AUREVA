import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { unlockBodyScroll } from '../../hooks/useScrollState'

export function ScrollToTop() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    // Ensure no lingering modal or Razorpay overlay leaves the page scroll-locked
    unlockBodyScroll()
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, search])

  return null
}
