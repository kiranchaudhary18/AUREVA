import { env } from '../config/env.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import User from '../models/User.js'
import { formatSafeUser } from '../services/authService.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { verifyAuthToken } from '../utils/generateToken.js'

/**
 * Verifies the HTTP-only JWT cookie, checks user existence/active status,
 * enforces tokenVersion invalidation, and attaches safe user details to req.user.
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[env.cookieName]

  if (!token) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      'Authentication required. Please sign in.',
    )
  }

  let payload
  try {
    payload = verifyAuthToken(token)
  } catch {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      'Invalid or expired authentication token.',
    )
  }

  const userId = payload?.sub
  if (!userId) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      'Invalid authentication token payload.',
    )
  }

  const user = await User.findById(userId).select('+tokenVersion')

  if (!user) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      'Account no longer exists. Please sign in again.',
    )
  }

  if (!user.isActive) {
    throw new ApiError(
      HTTP_STATUS.FORBIDDEN,
      'Your account is inactive. Please contact support.',
    )
  }

  const currentTokenVersion = user.tokenVersion ?? 0
  if (payload.tv !== currentTokenVersion) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      'Session is no longer valid. Please sign in again.',
    )
  }

  req.user = formatSafeUser(user)
  req.authUserId = user._id
  return next()
})
