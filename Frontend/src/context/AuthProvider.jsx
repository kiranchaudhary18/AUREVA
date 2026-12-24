import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../hooks/useStore'
import { extractApiError } from '../services/api'
import {
  changePasswordRequest,
  fetchCurrentUser,
  forgotPasswordRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
  resetPasswordRequest,
  updateAuthProfile,
} from '../services/authService'
import { normalizeUser } from '../utils/apiAdapters'
import { AuthContext } from './authContext'

function emitAuthChanged(nextUser, reason = 'update') {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent('aureva:auth-changed', {
      detail: { user: nextUser, reason },
    }),
  )
}

function emitLogoutStart() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('aureva:auth-logout-start'))
}

function splitFullName(fullName = '') {
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean)
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' '),
  }
}

/**
 * Backend-integrated authentication provider using HttpOnly JWT cookies.
 * Never stores JWT tokens or password hashes in localStorage/sessionStorage.
 */
export function AuthProvider({ children }) {
  const { showToast } = useStore()
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const expiredNotifiedRef = useRef(false)

  // Restore authenticated session from HttpOnly cookie on initial load/refresh
  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function restoreSession() {
      try {
        const res = await fetchCurrentUser({ signal: controller.signal })
        if (!active) return
        const normalized = normalizeUser(res?.data?.user)
        setUser(normalized)
        emitAuthChanged(normalized, 'init')
      } catch {
        if (!active) return
        setUser(null)
        emitAuthChanged(null, 'init')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    restoreSession()

    return () => {
      active = false
      controller.abort()
    }
  }, [])

  // Handle mid-session 401 expiry emitted by Axios response interceptor
  useEffect(() => {
    function handleSessionExpired() {
      emitLogoutStart()
      setUser(null)
      emitAuthChanged(null, 'session-expired')
      if (!expiredNotifiedRef.current) {
        expiredNotifiedRef.current = true
        showToast('Your session has expired. Please sign in again.')
        setTimeout(() => {
          expiredNotifiedRef.current = false
        }, 3000)
      }
    }

    window.addEventListener('aureva:session-expired', handleSessionExpired)
    return () => {
      window.removeEventListener('aureva:session-expired', handleSessionExpired)
    }
  }, [showToast])

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetchCurrentUser()
      const normalized = normalizeUser(res?.data?.user)
      setUser(normalized)
      emitAuthChanged(normalized, 'refresh')
      return normalized
    } catch {
      setUser(null)
      emitAuthChanged(null, 'session-expired')
      return null
    }
  }, [])

  const signup = useCallback(
    async ({ fullName, firstName, lastName, email, phone, password, confirmPassword }) => {
      try {
        const split = splitFullName(fullName)
        const payload = {
          firstName: (firstName || split.firstName).trim(),
          lastName: (lastName ?? split.lastName).trim(),
          email: email.trim().toLowerCase(),
          phone: (phone || '').trim(),
          password,
          confirmPassword: confirmPassword || password,
        }
        const res = await registerRequest(payload)
        const normalized = normalizeUser(res?.data?.user)
        setUser(normalized)
        emitAuthChanged(normalized, 'signup')
        showToast(`Welcome to AUREVA, ${normalized?.firstName || 'Client'}`)
        return { ok: true, user: normalized }
      } catch (err) {
        return {
          ok: false,
          error: extractApiError(err, 'Unable to create your account.'),
        }
      }
    },
    [showToast],
  )

  const login = useCallback(
    async ({ email, password }) => {
      try {
        const res = await loginRequest({
          email: email.trim().toLowerCase(),
          password,
        })
        const normalized = normalizeUser(res?.data?.user)
        setUser(normalized)
        emitAuthChanged(normalized, 'login')
        showToast(`Welcome back, ${normalized?.firstName || 'Client'}`)
        return { ok: true, user: normalized }
      } catch (err) {
        return {
          ok: false,
          error: extractApiError(err, 'Invalid email or password.'),
        }
      }
    },
    [showToast],
  )

  const logout = useCallback(async () => {
    // Synchronously invalidate all in-flight authenticated cart/wishlist/merge requests
    // BEFORE sending the network logout call so no stale response can overwrite guest state.
    emitLogoutStart()
    try {
      await logoutRequest()
    } catch {
      // Clear local auth state even if network request fails
    } finally {
      setUser(null)
      emitAuthChanged(null, 'logout')
      showToast('Signed out of your account')
    }
  }, [showToast])

  const updateProfile = useCallback(
    async ({ fullName, firstName, lastName, phone, profileImage, avatar }) => {
      try {
        const split = splitFullName(fullName)
        const payload = {}
        const nextFirst = (firstName || split.firstName).trim()
        if (nextFirst) payload.firstName = nextFirst
        const nextLast = lastName !== undefined ? lastName.trim() : split.lastName
        if (nextLast !== undefined) payload.lastName = nextLast
        if (phone !== undefined) payload.phone = phone.trim()

        // Backend accepts http(s) URLs or relative paths (not huge base64 data URIs)
        const imgCandidate = profileImage !== undefined ? profileImage : avatar
        if (
          typeof imgCandidate === 'string' &&
          (imgCandidate === '' ||
            imgCandidate.startsWith('https://') ||
            imgCandidate.startsWith('http://') ||
            imgCandidate.startsWith('/'))
        ) {
          payload.profileImage = imgCandidate
        }

        const res = await updateAuthProfile(payload)
        const normalized = normalizeUser(res?.data?.user)
        setUser(normalized)
        emitAuthChanged(normalized, 'profile')
        showToast('Profile updated')
        return { ok: true, user: normalized }
      } catch (err) {
        const message = extractApiError(err, 'Unable to update your profile.')
        showToast(message)
        return { ok: false, error: message }
      }
    },
    [showToast],
  )

  const changePassword = useCallback(
    async ({ currentPassword, newPassword, confirmPassword }) => {
      try {
        const res = await changePasswordRequest({
          currentPassword,
          newPassword,
          confirmPassword: confirmPassword || newPassword,
        })
        if (res?.data?.user) {
          const normalized = normalizeUser(res.data.user)
          setUser(normalized)
        }
        showToast('Password changed successfully')
        return { ok: true, message: res?.message || 'Password updated.' }
      } catch (err) {
        return {
          ok: false,
          error: extractApiError(err, 'Unable to change password.'),
        }
      }
    },
    [showToast],
  )

  const forgotPassword = useCallback(async ({ email }) => {
    try {
      const res = await forgotPasswordRequest({ email: email.trim().toLowerCase() })
      return {
        ok: true,
        message:
          res?.message ||
          'If an account exists for that email, reset instructions have been prepared.',
      }
    } catch (err) {
      return {
        ok: false,
        error: extractApiError(err, 'Unable to process password reset request.'),
      }
    }
  }, [])

  const resetPassword = useCallback(async ({ token, newPassword, confirmPassword }) => {
    try {
      const res = await resetPasswordRequest({
        token: token.trim(),
        newPassword,
        confirmPassword: confirmPassword || newPassword,
      })
      setUser(null)
      emitAuthChanged(null, 'password-reset')
      return {
        ok: true,
        message: res?.message || 'Password reset successful. Please sign in.',
      }
    } catch (err) {
      return {
        ok: false,
        error: extractApiError(err, 'Reset token is invalid or expired.'),
      }
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      signup,
      login,
      logout,
      updateProfile,
      changePassword,
      forgotPassword,
      resetPassword,
      refreshUser,
    }),
    [
      user,
      isLoading,
      signup,
      login,
      logout,
      updateProfile,
      changePassword,
      forgotPassword,
      resetPassword,
      refreshUser,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
