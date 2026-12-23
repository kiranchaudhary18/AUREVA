export const USER_ROLES = Object.freeze({
  CUSTOMER: 'customer',
  ADMIN: 'admin',
})
export const USER_ROLE_VALUES = Object.freeze(Object.values(USER_ROLES))

export const ADDRESS_TYPES = Object.freeze({
  HOME: 'home',
  WORK: 'work',
  OTHER: 'other',
})
export const ADDRESS_TYPE_VALUES = Object.freeze(Object.values(ADDRESS_TYPES))

export const DISCOUNT_TYPES = Object.freeze({
  PERCENTAGE: 'percentage',
  FIXED: 'fixed',
})
export const DISCOUNT_TYPE_VALUES = Object.freeze(Object.values(DISCOUNT_TYPES))

export const OFFER_DISPLAY_FREQUENCIES = Object.freeze({
  PAGE_LOAD: 'page-load',
  SESSION: 'session',
  DAILY: 'daily',
  ALWAYS: 'always',
})
export const OFFER_DISPLAY_FREQUENCY_VALUES = Object.freeze(
  Object.values(OFFER_DISPLAY_FREQUENCIES),
)

export const HOMEPAGE_SECTION_TYPES = Object.freeze({
  HERO: 'hero',
  BRAND_INTRO: 'brand-intro',
  SHOP_BY_CATEGORY: 'shop-by-category',
  CATEGORY_BANNER: 'category-banner',
  FEATURED_PRODUCTS: 'featured-products',
  EDITORIAL_BANNER: 'editorial-banner',
  NEW_ARRIVALS: 'new-arrivals',
  INSPIRATION: 'inspiration',
  BENEFITS: 'benefits',
  TESTIMONIALS: 'testimonials',
  NEWSLETTER: 'newsletter',
  LIFESTYLE: 'lifestyle',
})
export const HOMEPAGE_SECTION_TYPE_VALUES = Object.freeze(
  Object.values(HOMEPAGE_SECTION_TYPES),
)

export const DELIVERY_METHODS = Object.freeze({
  STANDARD: 'standard',
  EXPRESS: 'express',
})
export const DELIVERY_METHOD_VALUES = Object.freeze(
  Object.values(DELIVERY_METHODS),
)

export const PAYMENT_METHODS = Object.freeze({
  COD: 'cod',
  ONLINE: 'online',
})
export const PAYMENT_METHOD_VALUES = Object.freeze(
  Object.values(PAYMENT_METHODS),
)

export const PAYMENT_STATUSES = Object.freeze({
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUND_PENDING: 'refund-pending',
  REFUNDED: 'refunded',
})
export const PAYMENT_STATUS_VALUES = Object.freeze(
  Object.values(PAYMENT_STATUSES),
)

export const ORDER_STATUSES = Object.freeze({
  PENDING: 'pending',
  PLACED: 'placed',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
})
export const ORDER_STATUS_VALUES = Object.freeze(Object.values(ORDER_STATUSES))

export const CANCELLABLE_ORDER_STATUSES = Object.freeze([
  ORDER_STATUSES.PENDING,
  ORDER_STATUSES.PLACED,
  ORDER_STATUSES.CONFIRMED,
  ORDER_STATUSES.PROCESSING,
])

export const ORDER_STATUS_TRANSITIONS = Object.freeze({
  [ORDER_STATUSES.PENDING]: Object.freeze([
    ORDER_STATUSES.PLACED,
    ORDER_STATUSES.CONFIRMED,
    ORDER_STATUSES.CANCELLED,
  ]),
  [ORDER_STATUSES.PLACED]: Object.freeze([
    ORDER_STATUSES.CONFIRMED,
    ORDER_STATUSES.PROCESSING,
    ORDER_STATUSES.CANCELLED,
  ]),
  [ORDER_STATUSES.CONFIRMED]: Object.freeze([
    ORDER_STATUSES.PROCESSING,
    ORDER_STATUSES.SHIPPED,
    ORDER_STATUSES.CANCELLED,
  ]),
  [ORDER_STATUSES.PROCESSING]: Object.freeze([
    ORDER_STATUSES.SHIPPED,
    ORDER_STATUSES.CANCELLED,
  ]),
  [ORDER_STATUSES.SHIPPED]: Object.freeze([ORDER_STATUSES.DELIVERED]),
  [ORDER_STATUSES.DELIVERED]: Object.freeze([]),
  [ORDER_STATUSES.CANCELLED]: Object.freeze([]),
})

export const CHECKOUT_SESSION_STATUSES = Object.freeze({
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  STOCK_CONFLICT: 'stock-conflict',
  EXPIRED: 'expired',
})
export const CHECKOUT_SESSION_STATUS_VALUES = Object.freeze(
  Object.values(CHECKOUT_SESSION_STATUSES),
)

export const REVIEW_STATUSES = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
})
export const REVIEW_STATUS_VALUES = Object.freeze(
  Object.values(REVIEW_STATUSES),
)

export const CONTACT_STATUSES = Object.freeze({
  NEW: 'new',
  PENDING: 'pending',
  IN_PROGRESS: 'in-progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
})
export const CONTACT_STATUS_VALUES = Object.freeze(
  Object.values(CONTACT_STATUSES),
)

export const CONTACT_STATUS_TRANSITIONS = Object.freeze({
  [CONTACT_STATUSES.NEW]: Object.freeze([
    CONTACT_STATUSES.PENDING,
    CONTACT_STATUSES.IN_PROGRESS,
    CONTACT_STATUSES.RESOLVED,
    CONTACT_STATUSES.CLOSED,
  ]),
  [CONTACT_STATUSES.PENDING]: Object.freeze([
    CONTACT_STATUSES.IN_PROGRESS,
    CONTACT_STATUSES.RESOLVED,
    CONTACT_STATUSES.CLOSED,
  ]),
  [CONTACT_STATUSES.IN_PROGRESS]: Object.freeze([
    CONTACT_STATUSES.PENDING,
    CONTACT_STATUSES.RESOLVED,
    CONTACT_STATUSES.CLOSED,
  ]),
  [CONTACT_STATUSES.RESOLVED]: Object.freeze([
    CONTACT_STATUSES.IN_PROGRESS,
    CONTACT_STATUSES.CLOSED,
  ]),
  [CONTACT_STATUSES.CLOSED]: Object.freeze([]),
})

export const CONTACT_INQUIRY_TYPES = Object.freeze([
  'Product Information',
  'Order Related',
  'Delivery & Shipping',
  'Returns & Refunds',
  'Design Consultation',
  'General Inquiry',
])

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
