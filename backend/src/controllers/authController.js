import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  changeUserPassword,
  loginUser,
  registerUser,
  requestPasswordReset,
  resetUserPassword,
  updateUserProfile,
} from '../services/authService.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { clearAuthCookie, setAuthCookie } from '../utils/generateToken.js'

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerUser(req.body)
  setAuthCookie(res, token)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Registration successful',
    data: { user },
  })
})

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body)
  setAuthCookie(res, token)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Login successful',
    data: { user },
  })
})

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message:
      'Logged out successfully. Authentication cookie cleared from this browser.',
  })
})

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Authenticated user retrieved',
    data: { user: req.user },
  })
})

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await updateUserProfile(req.authUserId, req.body)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  })
})

export const changePassword = asyncHandler(async (req, res) => {
  const { user, token } = await changeUserPassword(req.authUserId, req.body)
  // Refresh cookie for current session; prior tokens are invalidated via tokenVersion
  setAuthCookie(res, token)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message:
      'Password changed successfully. Other active sessions have been invalidated.',
    data: { user },
  })
})

export const forgotPassword = asyncHandler(async (req, res) => {
  const { message } = await requestPasswordReset(req.body)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message,
  })
})

export const resetPassword = asyncHandler(async (req, res) => {
  const { message } = await resetUserPassword(req.body)
  clearAuthCookie(res)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message,
  })
})
