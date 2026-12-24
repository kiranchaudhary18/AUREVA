import mongoose from 'mongoose'
import { ORDER_STATUSES } from '../constants/enums.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Address from '../models/Address.js'
import Cart from '../models/Cart.js'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import User from '../models/User.js'
import Wishlist from '../models/Wishlist.js'
import { ApiError } from '../utils/ApiError.js'
import { parsePagination } from '../utils/pagination.js'
import { formatSafeUser, updateUserProfile } from './authService.js'

export const DEFAULT_ACCOUNT_SETTINGS = Object.freeze({
  orderUpdates: true,
  newArrivals: true,
  designJournal: false,
  smsDelivery: true,
})

const PENDING_ORDER_STATUSES = new Set([
  ORDER_STATUSES.PENDING,
  ORDER_STATUSES.PLACED,
  ORDER_STATUSES.CONFIRMED,
  ORDER_STATUSES.PROCESSING,
])

function formatAccountSettings(rawSettings) {
  const src =
    rawSettings && typeof rawSettings.toObject === 'function'
      ? rawSettings.toObject()
      : rawSettings || {}

  return {
    orderUpdates:
      src.orderUpdates !== undefined
        ? Boolean(src.orderUpdates)
        : DEFAULT_ACCOUNT_SETTINGS.orderUpdates,
    newArrivals:
      src.newArrivals !== undefined
        ? Boolean(src.newArrivals)
        : DEFAULT_ACCOUNT_SETTINGS.newArrivals,
    designJournal:
      src.designJournal !== undefined
        ? Boolean(src.designJournal)
        : DEFAULT_ACCOUNT_SETTINGS.designJournal,
    smsDelivery:
      src.smsDelivery !== undefined
        ? Boolean(src.smsDelivery)
        : DEFAULT_ACCOUNT_SETTINGS.smsDelivery,
  }
}

function assertValidUserId(userId) {
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid user identifier')
  }
}

function summarizeRecentOrder(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  const itemCount = Array.isArray(obj.items)
    ? obj.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
    : 0

  return {
    id: String(obj._id),
    orderNumber: obj.orderNumber,
    grandTotal: obj.grandTotal,
    currency: obj.currency || 'INR',
    orderStatus: obj.orderStatus,
    paymentStatus: obj.paymentStatus,
    paymentMethod: obj.paymentMethod,
    itemCount,
    createdAt: obj.createdAt || null,
  }
}

/**
 * Computes a lightweight, authoritative account dashboard overview strictly
 * scoped to the authenticated user using efficient queries and aggregation.
 */
export async function getAccountOverview(userId) {
  assertValidUserId(userId)
  const userObjectId =
    userId instanceof mongoose.Types.ObjectId
      ? userId
      : new mongoose.Types.ObjectId(userId)

  const [user, orderStatusCounts, recentOrderDocs, wishlistDoc, addressCount, cartDoc] =
    await Promise.all([
      User.findById(userId),
      Order.aggregate([
        { $match: { user: userObjectId } },
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),
      Order.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          'orderNumber grandTotal currency orderStatus paymentStatus paymentMethod items createdAt',
        ),
      Wishlist.findOne({ user: userId }).select('products'),
      Address.countDocuments({ user: userId }),
      Cart.findOne({ user: userId }).select('items.quantity'),
    ])

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User account not found')
  }

  let totalOrders = 0
  let deliveredOrders = 0
  let pendingOrders = 0
  let shippedOrders = 0
  let cancelledOrders = 0

  for (const row of orderStatusCounts || []) {
    const count = Number(row.count || 0)
    totalOrders += count
    if (row._id === ORDER_STATUSES.DELIVERED) {
      deliveredOrders += count
    } else if (row._id === ORDER_STATUSES.SHIPPED) {
      shippedOrders += count
    } else if (row._id === ORDER_STATUSES.CANCELLED) {
      cancelledOrders += count
    } else if (PENDING_ORDER_STATUSES.has(row._id)) {
      pendingOrders += count
    }
  }

  // Count only currently active products so overview matches GET /api/wishlist
  let wishlistCount = 0
  const wishlistProductIds = Array.isArray(wishlistDoc?.products)
    ? wishlistDoc.products
    : []
  if (wishlistProductIds.length > 0) {
    wishlistCount = await Product.countDocuments({
      _id: { $in: wishlistProductIds },
      isActive: true,
    })
  }

  const cartItems = Array.isArray(cartDoc?.items) ? cartDoc.items : []
  const cartItemCount = cartItems.length
  const cartTotalQuantity = cartItems.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0,
  )

  return {
    profile: formatSafeUser(user),
    stats: {
      totalOrders,
      deliveredOrders,
      pendingOrders,
      shippedOrders,
      cancelledOrders,
      wishlistCount,
      savedAddressCount: Number(addressCount || 0),
      cartItemCount,
      cartTotalQuantity,
    },
    recentOrders: (recentOrderDocs || []).map(summarizeRecentOrder),
  }
}

export async function getAccountProfile(userId) {
  assertValidUserId(userId)
  const user = await User.findById(userId)
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User account not found')
  }
  return formatSafeUser(user)
}

/**
 * Reuses Step 3's updateUserProfile so profile validation and updates share
 * a single authoritative implementation.
 */
export async function updateAccountProfile(userId, updates) {
  assertValidUserId(userId)
  return updateUserProfile(userId, updates)
}

export async function getAccountSettings(userId) {
  assertValidUserId(userId)
  const user = await User.findById(userId).select('accountSettings')
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User account not found')
  }
  return formatAccountSettings(user.accountSettings)
}

/**
 * Updates only explicitly supplied preference keys using dotted $set paths
 * so untouched settings are preserved cleanly.
 */
export async function updateAccountSettings(userId, updates) {
  assertValidUserId(userId)

  const setFields = {}
  const allowedKeys = [
    'orderUpdates',
    'newArrivals',
    'designJournal',
    'smsDelivery',
  ]
  for (const key of allowedKeys) {
    if (updates[key] !== undefined) {
      setFields[`accountSettings.${key}`] = Boolean(updates[key])
    }
  }

  const updated = await User.findByIdAndUpdate(
    userId,
    { $set: setFields },
    { new: true, runValidators: true },
  ).select('accountSettings')

  if (!updated) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User account not found')
  }

  return formatAccountSettings(updated.accountSettings)
}

/**
 * Builds a paginated activity timeline strictly from existing User and Order
 * timestamps — never invents synthetic activity logs.
 */
export async function getAccountActivity(
  userId,
  { page = 1, limit = 10, type = 'all' } = {},
) {
  assertValidUserId(userId)
  const { page: safePage, limit: safeLimit, skip } = parsePagination({
    page,
    limit,
  })

  const [user, orderDocs] = await Promise.all([
    User.findById(userId).select('firstName lastName createdAt updatedAt lastLogin'),
    type === 'account'
      ? Promise.resolve([])
      : Order.find({ user: userId })
          .sort({ createdAt: -1 })
          .select('orderNumber grandTotal currency orderStatus paymentStatus createdAt statusHistory'),
  ])

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User account not found')
  }

  const events = []

  if (type === 'all' || type === 'account') {
    if (user.createdAt) {
      events.push({
        id: `account-created-${String(user._id)}`,
        type: 'account',
        event: 'account_created',
        title: 'Account created',
        description: 'Welcome to AUREVA – Furniture & Living.',
        timestamp: user.createdAt,
        metadata: null,
      })
    }

    if (
      user.updatedAt &&
      user.createdAt &&
      new Date(user.updatedAt).getTime() - new Date(user.createdAt).getTime() > 1000
    ) {
      events.push({
        id: `profile-updated-${new Date(user.updatedAt).getTime()}`,
        type: 'account',
        event: 'profile_updated',
        title: 'Account details updated',
        description: 'Your profile or account settings were last updated.',
        timestamp: user.updatedAt,
        metadata: null,
      })
    }

    if (user.lastLogin) {
      events.push({
        id: `last-login-${new Date(user.lastLogin).getTime()}`,
        type: 'account',
        event: 'last_login',
        title: 'Last sign-in',
        description: 'Most recent recorded login to your account.',
        timestamp: user.lastLogin,
        metadata: null,
      })
    }
  }

  if (type === 'all' || type === 'order') {
    for (const order of orderDocs || []) {
      const obj = typeof order.toObject === 'function' ? order.toObject() : order
      events.push({
        id: `order-${String(obj._id)}`,
        type: 'order',
        event: 'order_placed',
        title: `Order ${obj.orderNumber}`,
        description: `Status: ${obj.orderStatus} • Payment: ${obj.paymentStatus}`,
        timestamp: obj.createdAt,
        metadata: {
          orderId: String(obj._id),
          orderNumber: obj.orderNumber,
          orderStatus: obj.orderStatus,
          paymentStatus: obj.paymentStatus,
          grandTotal: obj.grandTotal,
          currency: obj.currency || 'INR',
        },
      })
    }
  }

  events.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  )

  const totalActivities = events.length
  const totalPages =
    totalActivities === 0 ? 0 : Math.ceil(totalActivities / safeLimit)
  const pagedEvents = events.slice(skip, skip + safeLimit)

  return {
    activities: pagedEvents,
    pagination: {
      currentPage: safePage,
      limit: safeLimit,
      totalActivities,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPreviousPage: safePage > 1 && totalPages > 0,
    },
  }
}
