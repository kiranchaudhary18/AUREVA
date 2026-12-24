import { Navigate, useLocation } from 'react-router-dom'
import { PageLoader } from '../common/PageLoader'
import { useAuth } from '../../hooks/useAuth'

/**
 * Guards authenticated routes (e.g. /account) while waiting for initial
 * HttpOnly cookie session restoration via GET /api/auth/me.
 */
export function ProtectedRoute({ children, reason = '' }) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <PageLoader label="Verifying your session..." />
  }

  if (!isAuthenticated) {
    const inferredReason =
      reason ||
      (location.pathname.startsWith('/checkout') ||
      location.pathname.startsWith('/order-confirmation')
        ? 'checkout'
        : '')
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: { pathname: location.pathname, search: location.search },
          reason: inferredReason,
        }}
      />
    )
  }

  return children
}
