import { normalizeIndianPhone } from './addressValidation'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const INDIAN_PHONE_REGEX = /^[6-9][0-9]{9}$/

export function evaluatePasswordStrength(password = '') {
  const checks = {
    length: password.length >= 8,
    upperLower: /[a-z]/.test(password) && /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  }

  const score = Object.values(checks).filter(Boolean).length

  let label = 'Too short'
  if (score === 1) label = 'Weak'
  if (score === 2) label = 'Fair'
  if (score === 3) label = 'Good'
  if (score === 4) label = 'Strong'

  return { score, label, checks }
}

export function validateLoginForm({ email, password }) {
  const errors = {}

  if (!email?.trim()) {
    errors.email = 'Please enter your email address.'
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!password) {
    errors.password = 'Please enter your password.'
  }

  return errors
}

export function validateSignupForm({
  fullName,
  email,
  phone,
  password,
  confirmPassword,
  acceptTerms,
}) {
  const errors = {}

  if (!fullName?.trim() || fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.'
  }

  if (!email?.trim()) {
    errors.email = 'Please enter your email address.'
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }

  const normalizedPhone = normalizeIndianPhone(phone)
  if (!phone?.trim()) {
    errors.phone = 'Please enter your mobile number.'
  } else if (!INDIAN_PHONE_REGEX.test(normalizedPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.'
  }

  const strength = evaluatePasswordStrength(password)
  if (!password) {
    errors.password = 'Please create a password.'
  } else if (!strength.checks.length) {
    errors.password = 'Password must be at least 8 characters long.'
  } else if (!/[A-Z]/.test(password)) {
    errors.password = 'Password must contain at least one uppercase letter (A–Z).'
  } else if (!/[a-z]/.test(password)) {
    errors.password = 'Password must contain at least one lowercase letter (a–z).'
  } else if (!/\d/.test(password)) {
    errors.password = 'Password must contain at least one number (0–9).'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  if (!acceptTerms) {
    errors.acceptTerms = 'Please accept the Terms & Conditions to continue.'
  }

  return errors
}

export function validateForgotEmail(email) {
  if (!email?.trim()) return 'Please enter your registered email address.'
  if (!EMAIL_REGEX.test(email.trim())) {
    return 'Please enter a valid email address.'
  }
  return ''
}

export function validateResetPasswordForm({ newPassword, confirmPassword }) {
  const errors = {}
  const strength = evaluatePasswordStrength(newPassword)

  if (!newPassword) {
    errors.newPassword = 'Please enter a new password.'
  } else if (!strength.checks.length) {
    errors.newPassword = 'Password must be at least 8 characters long.'
  } else if (!/[A-Z]/.test(newPassword)) {
    errors.newPassword = 'Password must contain at least one uppercase letter (A–Z).'
  } else if (!/[a-z]/.test(newPassword)) {
    errors.newPassword = 'Password must contain at least one lowercase letter (a–z).'
  } else if (!/\d/.test(newPassword)) {
    errors.newPassword = 'Password must contain at least one number (0–9).'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.'
  } else if (confirmPassword !== newPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}

export function validateProfileUpdate({ fullName, phone }) {
  const errors = {}

  if (!fullName?.trim() || fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.'
  }

  const normalizedPhone = normalizeIndianPhone(phone)
  if (!phone?.trim()) {
    errors.phone = 'Please enter your mobile number.'
  } else if (!INDIAN_PHONE_REGEX.test(normalizedPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.'
  }

  return errors
}

/**
 * Generates a random per-account salt for local demo credential verification.
 */
export function createSalt() {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(16)
    window.crypto.getRandomValues(bytes)
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  }
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`
}

/**
 * Hashes password with SHA-256 (Web Crypto API) so plaintext passwords are
 * never written to localStorage in this frontend-only demo.
 */
export async function hashPasswordForDemo(password, salt) {
  const input = `${salt}:${password}`

  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder()
    const buffer = await window.crypto.subtle.digest(
      'SHA-256',
      encoder.encode(input),
    )
    return Array.from(new Uint8Array(buffer), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join('')
  }

  // Non-cryptographic fallback solely for environments lacking SubtleCrypto
  let hash = 5381
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i)
  }
  return `demo-${(hash >>> 0).toString(16)}`
}
