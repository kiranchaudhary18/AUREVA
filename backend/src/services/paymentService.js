import Razorpay from 'razorpay'
import { env } from '../config/env.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { ApiError } from '../utils/ApiError.js'

let customClientOverride = null
let cachedClient = null
let cachedKeyId = null
let cachedKeySecret = null

/**
 * Allows automated tests to inject a mock Razorpay client without mutating global SDK state.
 */
export function setRazorpayClientForTesting(mockClient) {
  customClientOverride = mockClient
}

/**
 * Returns true when Razorpay API credentials are configured in environment variables.
 */
export function isRazorpayConfigured() {
  if (customClientOverride) return true
  return Boolean(env.razorpay.keyId && env.razorpay.keySecret)
}

/**
 * Returns the public Razorpay Key ID (safe to expose to checkout clients).
 * Never returns the Key Secret or Webhook Secret.
 */
export function getPublicRazorpayKeyId() {
  return env.razorpay.keyId || ''
}

function getRazorpayClient() {
  if (customClientOverride) return customClientOverride

  if (!isRazorpayConfigured()) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      'Online payment gateway is not configured on this server.',
    )
  }

  if (
    !cachedClient ||
    cachedKeyId !== env.razorpay.keyId ||
    cachedKeySecret !== env.razorpay.keySecret
  ) {
    cachedKeyId = env.razorpay.keyId
    cachedKeySecret = env.razorpay.keySecret
    cachedClient = new Razorpay({
      key_id: cachedKeyId,
      key_secret: cachedKeySecret,
    })
  }

  return cachedClient
}

/**
 * Creates a Razorpay order server-side using authoritative integer subunit amounts (paise).
 */
export async function createRazorpayOrder({
  amountPaise,
  currency = env.checkout.currency || 'INR',
  receipt,
  notes = {},
}) {
  const client = getRazorpayClient()

  if (!Number.isInteger(amountPaise) || amountPaise < 100) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Order amount must be at least 1.00 in the configured currency.',
    )
  }

  try {
    return await client.orders.create({
      amount: amountPaise,
      currency: String(currency).toUpperCase(),
      receipt: String(receipt).slice(0, 40),
      notes,
    })
  } catch (err) {
    if (err instanceof ApiError) throw err
    const gatewayMsg =
      err?.error?.description ||
      err?.message ||
      'Unable to initialize payment order with Razorpay.'
    throw new ApiError(HTTP_STATUS.BAD_GATEWAY || 502, gatewayMsg)
  }
}

/**
 * Fetches a Razorpay payment record server-side to confirm status, amount, currency,
 * and order binding before finalizing fulfillment when supported by the gateway client.
 */
export async function fetchRazorpayPayment(paymentId) {
  const client = getRazorpayClient()
  if (!client?.payments?.fetch) return null

  try {
    return await client.payments.fetch(paymentId)
  } catch (err) {
    const gatewayMsg =
      err?.error?.description ||
      err?.message ||
      'Unable to retrieve payment details from Razorpay.'
    throw new ApiError(HTTP_STATUS.BAD_GATEWAY || 502, gatewayMsg)
  }
}
