import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { ApiError } from './ApiError.js'

function getJwtSecret() {
  if (!env.jwtSecret || env.jwtSecret.trim().length < 16) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      'JWT_SECRET is missing or too short. Configure a strong secret in backend/.env.',
    )
  }
  return env.jwtSecret
}

export function signAuthToken({ userId, role, tokenVersion = 0 }) {
  return jwt.sign(
    {
      sub: String(userId),
      role,
      tv: tokenVersion,
    },
    getJwtSecret(),
    {
      algorithm: 'HS256',
      expiresIn: env.jwtExpiresIn,
    },
  )
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
  })
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: env.cookieMaxAgeMs,
  }
}

export function setAuthCookie(res, token) {
  res.cookie(env.cookieName, token, getAuthCookieOptions())
}

export function clearAuthCookie(res) {
  const { maxAge: _maxAge, ...clearOptions } = getAuthCookieOptions()
  res.clearCookie(env.cookieName, clearOptions)
}
