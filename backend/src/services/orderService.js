import mongoose from 'mongoose'
import {
  CANCELLABLE_ORDER_STATUSES,
  ORDER_STATUSES,
  ORDER_STATUS_TRANSITIONS,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from '../constants/enums.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Order from '../models/Order.js'
import User from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { parsePagination } from '../utils/pagination.js'
import {
  executeWithOptionalTransaction,
  restoreStockForItems,
} from './checkoutService.js'

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildDateRangeFilter(startDate, endDate) {
  const createdAt = {}
  if (startDate) {
    createdAt.$gte = new Date(startDate)
  }
  if (endDate) {
    const end = new Date(endDate)
    if (String(endDate).length <= 10) {
      end.setUTCHours(23, 59, 59, 999)
    }
    createdAt.$lte = end
  }
  return Object.keys(createdAt).length > 0 ? createdAt : null
}

function buildOrderPagination({ page, limit, total }) {
  const totalOrders = Math.max(0, Number(total) || 0)
  const totalPages = totalOrders === 0 ? 0 : Math.ceil(totalOrders / limit)
  return {
    currentPage: page,
    limit,
    totalOrders,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1 && totalPages > 0,
  }
}

export function serializeOrder(doc, { includeCustomer = false } = {}) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  const details = obj.paymentDetails || {}
  const customerObj =
    includeCustomer && obj.user && typeof obj.user === 'object' && obj.user._id
      ? {
          id: String(obj.user._id),
          firstName: obj.user.firstName || '',
          lastName: obj.user.lastName || '',
          email: obj.user.email || '',
          phone: obj.user.phone || '',
        }
      : undefined

  const serialized = {
    id: String(obj._id),
    orderNumber: obj.orderNumber,
    checkoutReference: obj.checkoutReference || null,
    items: (obj.items || []).map((item) => ({
      productId: String(
        typeof item.product === 'object' && item.product?._id
          ? item.product._id
          : item.product,
      ),
      name: item.productNameSnapshot,
      image: item.productImageSnapshot || '',
      sku: item.skuSnapshot,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      selectedColor: item.selectedColor || '',
      selectedMaterial: item.selectedMaterial || '',
      discount: item.discount || 0,
      finalItemTotal: item.finalItemTotal,
    })),
    shippingAddress: obj.shippingAddressSnapshot,
    billingAddress: obj.billingAddressSnapshot,
    pricing: {
      subtotal: obj.subtotal,
      discountTotal: obj.discountTotal || 0,
      shippingCharge: obj.shippingCharge || 0,
      taxAmount: obj.taxAmount || 0,
      grandTotal: obj.grandTotal,
    },
    currency: obj.currency || 'INR',
    deliveryMethod: obj.deliveryMethod || 'standard',
    appliedOffer: obj.appliedOffer
      ? String(
          typeof obj.appliedOffer === 'object' && obj.appliedOffer._id
            ? obj.appliedOffer._id
            : obj.appliedOffer,
        )
      : null,
    paymentMethod: obj.paymentMethod,
    paymentStatus: obj.paymentStatus,
    paymentDetails: {
      razorpayOrderId: details.razorpayOrderId || null,
      razorpayPaymentId: details.razorpayPaymentId || null,
      verifiedAt: details.verifiedAt || null,
      paidAmount: details.paidAmount ?? null,
      refundStatus: details.refundStatus || '',
      refundNote: details.refundNote || '',
    },
    orderStatus: obj.orderStatus,
    statusHistory: (obj.statusHistory || []).map((entry) => ({
      status: entry.status,
      changedAt: entry.changedAt,
      changedBy: entry.changedBy ? String(entry.changedBy) : null,
      note: entry.note || '',
    })),
    stockDecremented: Boolean(obj.stockDecremented),
    notes: obj.notes || '',
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
  }

  if (customerObj) {
    serialized.customer = customerObj
  }

  return serialized
}

function buildOrderLookupFilter(orderIdOrNumber, extraFilter = {}) {
  const raw = String(orderIdOrNumber || '').trim()
  if (mongoose.Types.ObjectId.isValid(raw)) {
    return { _id: raw, ...extraFilter }
  }
  return { orderNumber: raw.toUpperCase(), ...extraFilter }
}

export async function listUserOrders(userId, query) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  const filter = { user: userId }
  if (query.orderStatus) filter.orderStatus = query.orderStatus
  if (query.paymentStatus) filter.paymentStatus = query.paymentStatus

  const dateFilter = buildDateRangeFilter(query.startDate, query.endDate)
  if (dateFilter) filter.createdAt = dateFilter

  const [docs, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ])

  return {
    orders: docs.map((doc) => serializeOrder(doc)),
    pagination: buildOrderPagination({ page, limit, total }),
  }
}

export async function getUserOrderById(userId, orderIdOrNumber) {
  const filter = buildOrderLookupFilter(orderIdOrNumber, { user: userId })
  const order = await Order.findOne(filter)
  if (!order) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found')
  }
  return serializeOrder(order)
}

export async function cancelUserOrder(
  userId,
  orderIdOrNumber,
  { reason = 'Cancelled by customer' } = {},
) {
  const filter = buildOrderLookupFilter(orderIdOrNumber, { user: userId })
  const order = await Order.findOne(filter)
  if (!order) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found')
  }

  if (!CANCELLABLE_ORDER_STATUSES.includes(order.orderStatus)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Orders with status "${order.orderStatus}" can no longer be cancelled.`,
    )
  }

  const now = new Date()
  const wasPaid = order.paymentStatus === PAYMENT_STATUSES.PAID
  const nextPaymentStatus = wasPaid
    ? PAYMENT_STATUSES.REFUND_PENDING
    : order.paymentStatus

  const updated = await executeWithOptionalTransaction(async (session) => {
    const opts = session ? { session } : {}

    if (order.stockDecremented) {
      await restoreStockForItems(order.items, session)
    }

    const existingDetails =
      typeof order.paymentDetails?.toObject === 'function'
        ? order.paymentDetails.toObject()
        : order.paymentDetails || {}

    const nextPaymentDetails = {
      ...existingDetails,
      ...(wasPaid
        ? {
            refundStatus: 'pending',
            refundNote:
              'Order cancelled after payment. Refund requires gateway processing.',
          }
        : {}),
    }

    const historyNote = wasPaid
      ? `${reason}. Refund marked as pending.`
      : reason

    return Order.findOneAndUpdate(
      { _id: order._id, user: userId },
      {
        $set: {
          orderStatus: ORDER_STATUSES.CANCELLED,
          paymentStatus: nextPaymentStatus,
          stockDecremented: false,
          paymentDetails: nextPaymentDetails,
        },
        $push: {
          statusHistory: {
            status: ORDER_STATUSES.CANCELLED,
            changedAt: now,
            changedBy: userId,
            note: historyNote,
          },
        },
      },
      { new: true, ...opts },
    )
  })

  return serializeOrder(updated)
}

export async function listAdminOrders(query) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  const filter = {}
  if (query.orderStatus) filter.orderStatus = query.orderStatus
  if (query.paymentStatus) filter.paymentStatus = query.paymentStatus
  if (query.paymentMethod) filter.paymentMethod = query.paymentMethod

  const dateFilter = buildDateRangeFilter(query.startDate, query.endDate)
  if (dateFilter) filter.createdAt = dateFilter

  if (query.search) {
    const safeRegex = { $regex: escapeRegex(query.search.trim()), $options: 'i' }
    const matchingUsers = await User.find({
      $or: [
        { firstName: safeRegex },
        { lastName: safeRegex },
        { email: safeRegex },
      ],
    }).select('_id')
    const userIds = matchingUsers.map((u) => u._id)

    const orClauses = [
      { orderNumber: safeRegex },
      { 'shippingAddressSnapshot.fullName': safeRegex },
    ]
    if (userIds.length > 0) {
      orClauses.push({ user: { $in: userIds } })
    }
    filter.$or = orClauses
  }

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .populate({ path: 'user', select: 'firstName lastName email phone' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ])

  return {
    orders: docs.map((doc) => serializeOrder(doc, { includeCustomer: true })),
    pagination: buildOrderPagination({ page, limit, total }),
  }
}

export async function getAdminOrderById(orderIdOrNumber) {
  const filter = buildOrderLookupFilter(orderIdOrNumber)
  const order = await Order.findOne(filter).populate({
    path: 'user',
    select: 'firstName lastName email phone',
  })
  if (!order) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found')
  }
  return serializeOrder(order, { includeCustomer: true })
}

export async function updateAdminOrderStatus(
  orderIdOrNumber,
  { orderStatus, note = '' },
  adminUserId,
) {
  const filter = buildOrderLookupFilter(orderIdOrNumber)
  const order = await Order.findOne(filter)
  if (!order) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found')
  }

  const currentStatus = order.orderStatus
  const allowedNext = ORDER_STATUS_TRANSITIONS[currentStatus] || []

  if (currentStatus === orderStatus) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Order is already in "${orderStatus}" status.`,
    )
  }

  if (!allowedNext.includes(orderStatus)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Cannot transition order status from "${currentStatus}" to "${orderStatus}".`,
    )
  }

  const now = new Date()
  const isCancelling = orderStatus === ORDER_STATUSES.CANCELLED
  const shouldTriggerRefundPending =
    isCancelling && order.paymentStatus === PAYMENT_STATUSES.PAID

  const updated = await executeWithOptionalTransaction(async (session) => {
    const opts = session ? { session } : {}

    if (isCancelling && order.stockDecremented) {
      await restoreStockForItems(order.items, session)
    }

    const existingDetails =
      typeof order.paymentDetails?.toObject === 'function'
        ? order.paymentDetails.toObject()
        : order.paymentDetails || {}

    const setFields = {
      orderStatus,
    }

    if (isCancelling && order.stockDecremented) {
      setFields.stockDecremented = false
    }

    if (shouldTriggerRefundPending) {
      setFields.paymentStatus = PAYMENT_STATUSES.REFUND_PENDING
      setFields.paymentDetails = {
        ...existingDetails,
        refundStatus: 'pending',
        refundNote:
          note || 'Order cancelled by admin after payment. Refund pending.',
      }
    }

    return Order.findOneAndUpdate(
      { _id: order._id },
      {
        $set: setFields,
        $push: {
          statusHistory: {
            status: orderStatus,
            changedAt: now,
            changedBy: adminUserId,
            note: note || `Status updated from ${currentStatus} to ${orderStatus}.`,
          },
        },
      },
      { new: true, ...opts },
    )
  })

  return serializeOrder(updated)
}

/**
 * Safely updates payment status with strict server-side verification rules.
 * Never permits an admin request alone to mark an unverified online payment as "paid".
 */
export async function updateAdminPaymentStatus(
  orderIdOrNumber,
  { paymentStatus, note = '' },
  adminUserId,
) {
  const filter = buildOrderLookupFilter(orderIdOrNumber)
  const order = await Order.findOne(filter)
  if (!order) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found')
  }

  const currentPaymentStatus = order.paymentStatus
  if (currentPaymentStatus === paymentStatus) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Payment is already marked as "${paymentStatus}".`,
    )
  }

  const existingDetails =
    typeof order.paymentDetails?.toObject === 'function'
      ? order.paymentDetails.toObject()
      : order.paymentDetails || {}

  if (paymentStatus === PAYMENT_STATUSES.PAID) {
    if (order.paymentMethod === PAYMENT_METHODS.ONLINE) {
      if (!existingDetails.verifiedAt || !existingDetails.razorpayPaymentId) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          'Cannot mark an unverified online payment as paid. Payments must be verified via Razorpay signature or webhook.',
        )
      }
    } else if (order.orderStatus !== ORDER_STATUSES.DELIVERED) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        'Cash on Delivery orders can only be marked as paid after delivery.',
      )
    }
  } else if (paymentStatus === PAYMENT_STATUSES.REFUND_PENDING) {
    if (currentPaymentStatus !== PAYMENT_STATUSES.PAID) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        'Only paid orders can move to refund-pending status.',
      )
    }
  } else if (paymentStatus === PAYMENT_STATUSES.REFUNDED) {
    const canRefund =
      currentPaymentStatus === PAYMENT_STATUSES.REFUND_PENDING ||
      (currentPaymentStatus === PAYMENT_STATUSES.PAID &&
        (order.orderStatus === ORDER_STATUSES.CANCELLED ||
          existingDetails.refundStatus === 'stock-conflict-review'))
    if (!canRefund) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        'Order is not eligible to be marked as refunded from its current state.',
      )
    }
  } else if (paymentStatus === PAYMENT_STATUSES.FAILED) {
    if (currentPaymentStatus !== PAYMENT_STATUSES.PENDING) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        'Only pending payments can be marked as failed.',
      )
    }
  } else if (paymentStatus === PAYMENT_STATUSES.PENDING) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Cannot revert payment status back to pending.',
    )
  }

  const now = new Date()
  const nextDetails = {
    ...existingDetails,
    ...(paymentStatus === PAYMENT_STATUSES.REFUND_PENDING
      ? { refundStatus: 'pending', refundNote: note || existingDetails.refundNote || '' }
      : {}),
    ...(paymentStatus === PAYMENT_STATUSES.REFUNDED
      ? { refundStatus: 'completed', refundNote: note || existingDetails.refundNote || '' }
      : {}),
    ...(paymentStatus === PAYMENT_STATUSES.PAID && order.paymentMethod === PAYMENT_METHODS.COD
      ? { verifiedAt: now, paidAmount: order.grandTotal }
      : {}),
  }

  const updated = await Order.findOneAndUpdate(
    { _id: order._id },
    {
      $set: {
        paymentStatus,
        paymentDetails: nextDetails,
      },
      $push: {
        statusHistory: {
          status: order.orderStatus,
          changedAt: now,
          changedBy: adminUserId,
          note:
            note ||
            `Payment status updated from ${currentPaymentStatus} to ${paymentStatus}.`,
        },
      },
    },
    { new: true },
  )

  return serializeOrder(updated)
}
