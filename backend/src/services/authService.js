import { env } from '../config/env.js'
import { USER_ROLES } from '../constants/enums.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import User from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { sendPasswordResetEmail } from '../utils/emailUtils.js'
import { signAuthToken } from '../utils/generateToken.js'
import {
  comparePassword,
  generateResetToken,
  hashPassword,
  hashResetToken,
} from '../utils/passwordUtils.js'

export function formatSafeUser(userDoc) {
  return {
    id: String(userDoc._id),
    firstName: userDoc.firstName,
    lastName: userDoc.lastName || '',
    fullName: [userDoc.firstName, userDoc.lastName].filter(Boolean).join(' '),
    email: userDoc.email,
    phone: userDoc.phone || '',
    role: userDoc.role,
    profileImage: userDoc.profileImage || '',
    isEmailVerified: Boolean(userDoc.isEmailVerified),
    isActive: Boolean(userDoc.isActive),
    lastLogin: userDoc.lastLogin || null,
    createdAt: userDoc.createdAt || null,
    updatedAt: userDoc.updatedAt || null,
  }
}

export async function registerUser({
  firstName,
  lastName,
  email,
  phone,
  password,
}) {
  const normalizedEmail = email.trim().toLowerCase()

  const existing = await User.findOne({ email: normalizedEmail })
  if (existing) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      'An account with this email already exists.',
    )
  }

  const hashedPassword = await hashPassword(password)

  // Role is hardcoded to CUSTOMER — client-supplied roles are never trusted
  const user = await User.create({
    firstName,
    lastName: lastName || '',
    email: normalizedEmail,
    phone: phone || '',
    password: hashedPassword,
    role: USER_ROLES.CUSTOMER,
    isActive: true,
    tokenVersion: 0,
  })

  const token = signAuthToken({
    userId: user._id,
    role: user.role,
    tokenVersion: user.tokenVersion ?? 0,
  })

  return { user: formatSafeUser(user), token }
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase()

  const user = await User.findOne({ email: normalizedEmail }).select(
    '+password +tokenVersion',
  )

  // Generic message prevents account enumeration
  if (!user) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid credentials')
  }

  const isPasswordValid = await comparePassword(password, user.password)
  if (!isPasswordValid) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid credentials')
  }

  if (!user.isActive) {
    throw new ApiError(
      HTTP_STATUS.FORBIDDEN,
      'Your account is inactive. Please contact support.',
    )
  }

  user.lastLogin = new Date()
  await user.save()

  const token = signAuthToken({
    userId: user._id,
    role: user.role,
    tokenVersion: user.tokenVersion ?? 0,
  })

  return { user: formatSafeUser(user), token }
}

export async function updateUserProfile(userId, updates) {
  const allowedUpdates = {}
  if (updates.firstName !== undefined) allowedUpdates.firstName = updates.firstName
  if (updates.lastName !== undefined) allowedUpdates.lastName = updates.lastName
  if (updates.phone !== undefined) allowedUpdates.phone = updates.phone
  if (updates.profileImage !== undefined) {
    allowedUpdates.profileImage = updates.profileImage
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: allowedUpdates },
    { new: true, runValidators: true },
  )

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found')
  }

  return formatSafeUser(user)
}

export async function changeUserPassword(
  userId,
  { currentPassword, newPassword },
) {
  const user = await User.findById(userId).select('+password +tokenVersion')

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found')
  }

  const isCurrentValid = await comparePassword(currentPassword, user.password)
  if (!isCurrentValid) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      'Current password is incorrect',
    )
  }

  user.password = await hashPassword(newPassword)
  // Increment tokenVersion so all other active JWT sessions are invalidated immediately
  user.tokenVersion = (user.tokenVersion ?? 0) + 1
  await user.save()

  // Issue a fresh JWT cookie for the current session so the active user stays signed in
  const token = signAuthToken({
    userId: user._id,
    role: user.role,
    tokenVersion: user.tokenVersion,
  })

  return { user: formatSafeUser(user), token }
}

export async function requestPasswordReset({ email }) {
  const normalizedEmail = email.trim().toLowerCase()
  const genericMessage =
    'If an account exists for that email address, password reset instructions have been prepared.'

  const user = await User.findOne({ email: normalizedEmail }).select(
    '+passwordResetTokenHash +passwordResetExpiresAt',
  )

  // Always return the same generic message to prevent account enumeration
  if (!user || !user.isActive) {
    return { message: genericMessage }
  }

  const { rawToken, tokenHash } = generateResetToken()
  user.passwordResetTokenHash = tokenHash
  user.passwordResetExpiresAt = new Date(
    Date.now() + env.resetTokenExpireMinutes * 60 * 1000,
  )
  await user.save()

  await sendPasswordResetEmail({
    to: user.email,
    firstName: user.firstName,
    resetToken: rawToken,
  })

  return { message: genericMessage }
}

export async function resetUserPassword({ token, newPassword }) {
  const tokenHash = hashResetToken(token)

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+password +tokenVersion +passwordResetTokenHash +passwordResetExpiresAt')

  if (!user) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Reset token is invalid or has expired.',
    )
  }

  user.password = await hashPassword(newPassword)
  // Single-use token: clear immediately upon consumption
  user.passwordResetTokenHash = null
  user.passwordResetExpiresAt = null
  // Invalidate all existing sessions across every device
  user.tokenVersion = (user.tokenVersion ?? 0) + 1
  await user.save()

  return { message: 'Password reset successful. Please sign in with your new password.' }
}
