/**
 * Configurable storefront pricing, shipping, and mock coupon rules.
 * Designed for direct replacement by backend pricing/coupon APIs later.
 */

export const FREE_SHIPPING_THRESHOLD = 25000
export const STANDARD_SHIPPING_FEE = 1499

export const MOCK_COUPONS = [
  {
    code: 'AUREVA10',
    type: 'percent',
    value: 10,
    minOrder: 0,
    description: '10% off your order',
  },
  {
    code: 'WELCOME500',
    type: 'flat',
    value: 500,
    minOrder: 0,
    description: '₹500 off your order',
  },
  {
    code: 'LIVING2000',
    type: 'flat',
    value: 2000,
    minOrder: 40000,
    description: '₹2,000 off orders above ₹40,000',
  },
]

export function findCoupon(rawCode) {
  const normalized = String(rawCode || '').trim().toUpperCase()
  if (!normalized) return null
  return MOCK_COUPONS.find((coupon) => coupon.code === normalized) || null
}

export function calculateCouponDiscount(coupon, subtotal) {
  if (!coupon || subtotal <= 0) return 0
  if (coupon.minOrder && subtotal < coupon.minOrder) return 0

  const rawDiscount =
    coupon.type === 'percent'
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value

  // Never allow discount to exceed the order subtotal
  return Math.max(0, Math.min(rawDiscount, subtotal))
}

export function validateCouponCode(rawCode, subtotal, activeCouponCode) {
  const normalized = String(rawCode || '').trim().toUpperCase()

  if (!normalized) {
    return { valid: false, error: 'Please enter a coupon code.' }
  }

  if (activeCouponCode && activeCouponCode === normalized) {
    return {
      valid: false,
      error: `Coupon ${normalized} is already applied.`,
    }
  }

  const coupon = findCoupon(normalized)
  if (!coupon) {
    return {
      valid: false,
      error: 'Invalid coupon code. Try AUREVA10 or WELCOME500.',
    }
  }

  if (coupon.minOrder && subtotal < coupon.minOrder) {
    return {
      valid: false,
      error: `${coupon.code} requires a minimum subtotal of ₹${coupon.minOrder.toLocaleString('en-IN')}.`,
    }
  }

  return { valid: true, coupon }
}
