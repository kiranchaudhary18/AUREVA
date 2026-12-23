import crypto from 'node:crypto'

/**
 * Generates a unique, human-readable AUREVA order number (e.g., AUR-20261223-A1B2C3).
 */
export function generateOrderNumber(now = new Date()) {
  const y = now.getUTCFullYear()
  const m = String(now.getUTCMonth() + 1).padStart(2, '0')
  const d = String(now.getUTCDate()).padStart(2, '0')
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase()
  return `AUR-${y}${m}${d}-${rand}`
}

/**
 * Generates a unique checkout session / receipt reference (max 40 chars for Razorpay).
 */
export function generateCheckoutReference() {
  const ts = Date.now().toString(36).toUpperCase()
  const rand = crypto.randomBytes(4).toString('hex').toUpperCase()
  return `CHK-${ts}-${rand}`
}

/**
 * Converts a currency amount (e.g. INR rupees) into its smallest integer subunit (paise).
 */
export function toPaise(amount) {
  const num = Number(amount)
  if (!Number.isFinite(num) || num < 0) {
    throw new Error('Amount must be a non-negative finite number')
  }
  return Math.round(num * 100)
}

/**
 * Rounds currency values cleanly to 2 decimal places.
 */
export function roundCurrency(amount) {
  const num = Number(amount)
  if (!Number.isFinite(num)) return 0
  return Math.round((num + Number.EPSILON) * 100) / 100
}

/**
 * Computes a SHA-256 hex digest of a Buffer or string payload.
 */
export function sha256Hex(payload) {
  const input = Buffer.isBuffer(payload) ? payload : Buffer.from(String(payload ?? ''), 'utf8')
  return crypto.createHash('sha256').update(input).digest('hex')
}

/**
 * Timing-safe comparison of two hex signature strings.
 */
function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const cleanA = a.trim().toLowerCase()
  const cleanB = b.trim().toLowerCase()
  if (!cleanA || !cleanB || cleanA.length !== cleanB.length) return false
  try {
    const bufA = Buffer.from(cleanA, 'hex')
    const bufB = Buffer.from(cleanB, 'hex')
    if (bufA.length === 0 || bufA.length !== bufB.length) return false
    return crypto.timingSafeEqual(bufA, bufB)
  } catch {
    return false
  }
}

/**
 * Computes the expected Razorpay payment signature (HMAC-SHA256 of `${orderId}|${paymentId}`).
 */
export function computeRazorpayPaymentSignature({ orderId, paymentId, secret }) {
  return crypto
    .createHmac('sha256', String(secret))
    .update(`${orderId}|${paymentId}`)
    .digest('hex')
}

/**
 * Verifies Razorpay Checkout signature using HMAC-SHA256 and constant-time comparison.
 */
export function verifyRazorpaySignature({ orderId, paymentId, signature, secret }) {
  if (!orderId || !paymentId || !signature || !secret) return false
  const expected = computeRazorpayPaymentSignature({ orderId, paymentId, secret })
  return timingSafeEqualHex(expected, signature)
}

/**
 * Computes the expected Razorpay webhook signature (HMAC-SHA256 over the raw request body Buffer).
 */
export function computeWebhookSignature({ rawBody, secret }) {
  const bodyBuf = Buffer.isBuffer(rawBody)
    ? rawBody
    : Buffer.from(String(rawBody ?? ''), 'utf8')
  return crypto.createHmac('sha256', String(secret)).update(bodyBuf).digest('hex')
}

/**
 * Verifies Razorpay Webhook signature (`x-razorpay-signature`) over the exact raw request body.
 */
export function verifyWebhookSignature({ rawBody, signature, secret }) {
  if (!rawBody || !signature || !secret) return false
  const expected = computeWebhookSignature({ rawBody, secret })
  return timingSafeEqualHex(expected, signature)
}
