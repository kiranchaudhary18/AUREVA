import { HTTP_STATUS } from '../constants/httpStatus.js'
import { ApiError } from '../utils/ApiError.js'

/**
 * Restricts route access to users matching one of the specified roles.
 * Must run after requireAuth.
 */
export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new ApiError(
          HTTP_STATUS.UNAUTHORIZED,
          'Authentication required. Please sign in.',
        ),
      )
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(
          HTTP_STATUS.FORBIDDEN,
          'You do not have permission to access this resource.',
        ),
      )
    }

    return next()
  }
}
