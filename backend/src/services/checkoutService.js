import mongoose from 'mongoose'
import { env } from '../config/env.js'
import {
  CHECKOUT_SESSION_STATUSES,
  DELIVERY_METHODS,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from '../constants/enums.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Address from '../models/Address.js'
import Cart from '../models/Cart.js'
import CheckoutSession from '../models/CheckoutSession.js'
import Offer from '../models/Offer.js'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import User from '../models/User.js'
import WebhookEvent from '../models/WebhookEvent.js'
import { ApiError } from '../utils/ApiError.js'
import { sendOrderConfirmationEmail } from '../utils/emailUtils.js'
import {
  generateCheckoutReference,
  generateOrderNumber,
  roundCurrency,
  sha256Hex,
  toPaise,
  verifyRazorpaySignature,
  verifyWebhookSignature,
} from '../utils/paymentUtils.js'
import { buildAddressSnapshot } from './addressService.js'
import { calculateOfferDiscount } from './offerService.js'
import {
  createRazorpayOrder,
  fetchRazorpayPayment,
  getPublicRazorpayKeyId,
  isRazorpayConfigured,
} from './paymentService.js'

const CHECKOUT_PRODUCT_SELECT =
  'name slug sku price compareAtPrice stock thumbnail images category subcategory material isActive'

/**
 * Runs multi-document updates inside a MongoDB transaction on replica sets (e.g., Atlas),
 * and safely executes ordered atomic queries on standalone/test connections.
 */
export async function executeWithOptionalTransaction(work) {
  const isConnectedReplicaSet =
    mongoose.connection.readyState === 1 &&
    mongoose.connection.client?.topology?.description?.type?.includes('ReplicaSet')

  if (!isConnectedReplicaSet) {
    return work(null, false)
  }

  const session = await mongoose.startSession()
  try {
    let result
    await session.withTransaction(async () => {
      result = await work(session, true)
    })
    return result
  } finally {
    await session.endSession()
  }
}

function calculateShippingCharge(subtotal, deliveryMethod = DELIVERY_METHODS.STANDARD) {
  if (subtotal <= 0) return 0
  const { freeShippingThreshold, standardShippingFee, expressDeliverySurcharge } =
    env.checkout

  const baseFee =
    freeShippingThreshold !== null && subtotal >= freeShippingThreshold
      ? 0
      : standardShippingFee

  if (deliveryMethod === DELIVERY_METHODS.EXPRESS) {
    return roundCurrency(baseFee + expressDeliverySurcharge)
  }
  return roundCurrency(baseFee)
}

function calculateTaxAmount(taxableAmount) {
  const rate = env.checkout.taxRatePercent
  if (!rate || rate <= 0 || taxableAmount <= 0) return 0
  return roundCurrency((taxableAmount * rate) / 100)
}

async function loadOwnedAddress(userId, addressId, label = 'Shipping') {
  if (!mongoose.Types.ObjectId.isValid(addressId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, `Invalid ${label.toLowerCase()} address ID`)
  }
  const address = await Address.findOne({ _id: addressId, user: userId })
  if (!address) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, `${label} address not found`)
  }
  return address
}

async function loadValidatedCartItems(userId) {
  const cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: CHECKOUT_PRODUCT_SELECT,
  })

  if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Your shopping cart is empty')
  }

  const lineItems = []
  const payableItemsForOffer = []
  let subtotal = 0

  for (const item of cart.items) {
    const product =
      item.product && typeof item.product === 'object' && item.product._id
        ? item.product
        : null

    if (!product || product.isActive === false) {
      const label = product?.name || 'One of the items in your cart'
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `${label} is no longer available. Please remove it from your cart before checkout.`,
      )
    }

    const quantity = Number(item.quantity)
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Invalid quantity for ${product.name}`,
      )
    }

    const availableStock = Number(product.stock || 0)
    if (availableStock < quantity) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        availableStock <= 0
          ? `${product.name} is currently out of stock`
          : `Insufficient stock for ${product.name}. Only ${availableStock} unit(s) available.`,
      )
    }

    const unitPrice = roundCurrency(Number(product.price))
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Invalid pricing configuration for ${product.name}`,
      )
    }

    const itemSubtotal = roundCurrency(unitPrice * quantity)
    subtotal = roundCurrency(subtotal + itemSubtotal)

    payableItemsForOffer.push({ product, quantity })
    lineItems.push({
      product: product._id,
      productId: String(product._id),
      productNameSnapshot: product.name,
      productImageSnapshot: product.thumbnail || product.images?.[0] || '',
      skuSnapshot: String(product.sku || '').toUpperCase(),
      unitPrice,
      quantity,
      selectedColor: item.selectedColor || '',
      selectedMaterial: item.selectedMaterial || '',
      itemSubtotal,
      discount: 0,
      finalItemTotal: itemSubtotal,
    })
  }

  return { cart, lineItems, payableItemsForOffer, subtotal }
}

function allocateOfferDiscount(lineItems, eligibleProductIds, totalDiscount) {
  if (!totalDiscount || totalDiscount <= 0) {
    return lineItems
  }

  const eligibleSet = new Set(eligibleProductIds.map(String))
  const eligibleIndexes = lineItems
    .map((item, idx) => (eligibleSet.has(item.productId) ? idx : -1))
    .filter((idx) => idx >= 0)

  const eligibleTotal = eligibleIndexes.reduce(
    (sum, idx) => sum + lineItems[idx].itemSubtotal,
    0,
  )
  if (eligibleTotal <= 0) return lineItems

  let remaining = roundCurrency(totalDiscount)
  eligibleIndexes.forEach((idx, pos) => {
    const item = lineItems[idx]
    let share
    if (pos === eligibleIndexes.length - 1) {
      share = Math.min(remaining, item.itemSubtotal)
    } else {
      share = Math.min(
        roundCurrency((totalDiscount * item.itemSubtotal) / eligibleTotal),
        remaining,
        item.itemSubtotal,
      )
    }
    item.discount = roundCurrency(share)
    item.finalItemTotal = roundCurrency(item.itemSubtotal - item.discount)
    remaining = roundCurrency(remaining - item.discount)
  })

  return lineItems
}

async function evaluateSelectedOffer(offerId, payableItemsForOffer) {
  if (!offerId) {
    return { offer: null, discountAmount: 0, eligibleProductIds: [], summary: null }
  }

  if (!mongoose.Types.ObjectId.isValid(offerId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid offer ID')
  }

  const offer = await Offer.findById(offerId)
  if (!offer) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Selected promotional offer not found')
  }

  const evaluation = calculateOfferDiscount({
    offer,
    items: payableItemsForOffer,
    now: new Date(),
  })

  if (!evaluation.eligible) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      evaluation.reason || 'Selected offer is not eligible for your cart',
    )
  }

  return {
    offer,
    discountAmount: roundCurrency(evaluation.discountAmount),
    eligibleProductIds: evaluation.eligibleProductIds,
    summary: {
      id: String(offer._id),
      title: offer.title,
      slug: offer.slug,
      discountLabel: offer.discountLabel,
      discountType: offer.discountType,
      discountValue: offer.discountValue,
      discountAmount: roundCurrency(evaluation.discountAmount),
    },
  }
}

/**
 * Atomically decrements stock for each ordered item.
 * Prevents overselling by requiring `{ isActive: true, stock: { $gte: quantity } }`.
 * Rolls back prior decrements if any subsequent item fails outside a transaction.
 */
export async function atomicDecrementStock(items, session = null, inTransaction = false) {
  const opts = session ? { new: true, session } : { new: true }
  const decremented = []

  for (const item of items) {
    const productId = item.product?._id || item.product
    const qty = Number(item.quantity)

    const updated = await Product.findOneAndUpdate(
      { _id: productId, isActive: true, stock: { $gte: qty } },
      { $inc: { stock: -qty } },
      opts,
    )

    if (!updated) {
      if (!inTransaction && decremented.length > 0) {
        for (const prev of decremented) {
          await Product.findOneAndUpdate(
            { _id: prev.productId },
            { $inc: { stock: prev.quantity } },
            opts,
          )
        }
      }
      return {
        ok: false,
        failedProductId: String(productId),
        failedProductName: item.productNameSnapshot || 'Product',
      }
    }

    decremented.push({ productId, quantity: qty })
  }

  return { ok: true, decremented }
}

/**
 * Restores stock for cancelled orders whose stock was previously decremented.
 */
export async function restoreStockForItems(items, session = null) {
  const opts = session ? { new: true, session } : { new: true }
  for (const item of items) {
    const productId = item.product?._id || item.product
    const qty = Number(item.quantity)
    if (!productId || !Number.isInteger(qty) || qty <= 0) continue

    await Product.findOneAndUpdate(
      { _id: productId },
      { $inc: { stock: qty } },
      opts,
    )
  }
}

function toOrderItemSnapshots(lineItems) {
  return lineItems.map((item) => ({
    product: item.product,
    productNameSnapshot: item.productNameSnapshot,
    productImageSnapshot: item.productImageSnapshot,
    skuSnapshot: item.skuSnapshot,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    selectedColor: item.selectedColor,
    selectedMaterial: item.selectedMaterial,
    discount: item.discount,
    finalItemTotal: item.finalItemTotal,
  }))
}

export async function calculateCheckoutSummary(
  userId,
  {
    addressId,
    billingAddressId,
    offerId,
    paymentMethod = PAYMENT_METHODS.ONLINE,
    deliveryMethod = DELIVERY_METHODS.STANDARD,
    notes = '',
  },
) {
  const shippingAddress = await loadOwnedAddress(userId, addressId, 'Shipping')
  const billingAddress = billingAddressId
    ? await loadOwnedAddress(userId, billingAddressId, 'Billing')
    : shippingAddress

  const { lineItems, payableItemsForOffer, subtotal } =
    await loadValidatedCartItems(userId)

  const offerResult = await evaluateSelectedOffer(offerId, payableItemsForOffer)
  const discountTotal = offerResult.discountAmount

  allocateOfferDiscount(lineItems, offerResult.eligibleProductIds, discountTotal)

  const taxableSubtotal = roundCurrency(Math.max(0, subtotal - discountTotal))
  const shippingCharge = calculateShippingCharge(taxableSubtotal, deliveryMethod)
  const taxAmount = calculateTaxAmount(taxableSubtotal)
  const grandTotal = roundCurrency(taxableSubtotal + shippingCharge + taxAmount)
  const currency = env.checkout.currency || 'INR'

  const availablePaymentMethods = []
  if (isRazorpayConfigured()) availablePaymentMethods.push(PAYMENT_METHODS.ONLINE)
  if (env.checkout.enableCod) availablePaymentMethods.push(PAYMENT_METHODS.COD)

  return {
    items: lineItems.map((item) => ({
      productId: item.productId,
      name: item.productNameSnapshot,
      image: item.productImageSnapshot,
      sku: item.skuSnapshot,
      selectedColor: item.selectedColor,
      selectedMaterial: item.selectedMaterial,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      itemSubtotal: item.itemSubtotal,
      discount: item.discount,
      finalItemTotal: item.finalItemTotal,
    })),
    shippingAddress: buildAddressSnapshot(shippingAddress),
    billingAddress: buildAddressSnapshot(billingAddress),
    appliedOffer: offerResult.summary,
    deliveryMethod,
    paymentMethod,
    currency,
    pricing: {
      subtotal,
      discountTotal,
      taxableSubtotal,
      shippingCharge,
      taxRatePercent: env.checkout.taxRatePercent,
      taxAmount,
      grandTotal,
      amountPaise: toPaise(grandTotal),
    },
    availablePaymentMethods,
    notes,
    // Internal references stripped cleanly in controller response
    _internal: {
      itemSnapshots: toOrderItemSnapshots(lineItems),
      offerId: offerResult.offer ? offerResult.offer._id : null,
    },
  }
}

export async function createCheckoutPaymentOrder(userId, payload) {
  if (!isRazorpayConfigured()) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      'Online payments are not currently configured on this server.',
    )
  }

  const summary = await calculateCheckoutSummary(userId, {
    ...payload,
    paymentMethod: PAYMENT_METHODS.ONLINE,
  })

  if (summary.pricing.amountPaise < 100) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Order total must be at least 1.00 to initiate online payment.',
    )
  }

  const checkoutReference = generateCheckoutReference()
  const razorpayOrder = await createRazorpayOrder({
    amountPaise: summary.pricing.amountPaise,
    currency: summary.currency,
    receipt: checkoutReference,
    notes: {
      userId: String(userId),
      checkoutReference,
    },
  })

  const expiresAt = new Date(
    Date.now() + env.checkout.sessionTtlMinutes * 60 * 1000,
  )

  await CheckoutSession.create({
    reference: checkoutReference,
    user: userId,
    itemsSnapshot: summary._internal.itemSnapshots,
    shippingAddressSnapshot: summary.shippingAddress,
    billingAddressSnapshot: summary.billingAddress,
    appliedOffer: summary._internal.offerId,
    subtotal: summary.pricing.subtotal,
    discountTotal: summary.pricing.discountTotal,
    shippingCharge: summary.pricing.shippingCharge,
    taxAmount: summary.pricing.taxAmount,
    grandTotal: summary.pricing.grandTotal,
    amountPaise: summary.pricing.amountPaise,
    currency: summary.currency,
    deliveryMethod: summary.deliveryMethod,
    notes: summary.notes,
    razorpayOrderId: razorpayOrder.id,
    status: CHECKOUT_SESSION_STATUSES.PENDING,
    expiresAt,
  })

  // Strictly return public details only — NEVER expose RAZORPAY_KEY_SECRET
  return {
    checkoutReference,
    razorpayOrderId: razorpayOrder.id,
    amount: summary.pricing.amountPaise,
    currency: summary.currency,
    keyId: getPublicRazorpayKeyId(),
    pricing: summary.pricing,
    expiresAt,
  }
}

async function finalizeVerifiedOnlineSession({
  checkoutSession,
  razorpayPaymentId,
  paidAmountPaise = null,
  verifiedAt = new Date(),
  source = 'client-verify',
  actingUserId = null,
}) {
  // Idempotency guard 1: checkout session already attached to an order
  if (checkoutSession.order) {
    const existing = await Order.findById(checkoutSession.order)
    if (existing) {
      return {
        order: existing,
        alreadyProcessed: true,
        stockConflict: checkoutSession.status === CHECKOUT_SESSION_STATUSES.STOCK_CONFLICT,
      }
    }
  }

  // Idempotency guard 2: check existing order by checkoutReference or razorpayPaymentId
  const existingByRefOrPayment = await Order.findOne({
    $or: [
      { checkoutReference: checkoutSession.reference },
      { 'paymentDetails.razorpayPaymentId': razorpayPaymentId },
    ],
  })
  if (existingByRefOrPayment) {
    return {
      order: existingByRefOrPayment,
      alreadyProcessed: true,
      stockConflict: existingByRefOrPayment.stockDecremented === false,
    }
  }

  // Authoritative amount verification when gateway payment data is supplied
  if (
    paidAmountPaise !== null &&
    paidAmountPaise !== undefined &&
    Number(paidAmountPaise) !== Number(checkoutSession.amountPaise)
  ) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Verified payment amount does not match the expected order total.',
    )
  }

  return executeWithOptionalTransaction(async (session, inTransaction) => {
    const opts = session ? { session } : {}
    const stockResult = await atomicDecrementStock(
      checkoutSession.itemsSnapshot,
      session,
      inTransaction,
    )

    const stockConflict = !stockResult.ok
    const orderStatus = stockConflict
      ? ORDER_STATUSES.PENDING
      : ORDER_STATUSES.CONFIRMED
    const statusNote = stockConflict
      ? `Payment verified via ${source}, but stock became unavailable for "${stockResult.failedProductName}". Flagged for manual review/refund.`
      : `Payment verified via ${source} and order confirmed.`

    const createdOrderArr = await Order.create(
      [
        {
          orderNumber: generateOrderNumber(verifiedAt),
          checkoutReference: checkoutSession.reference,
          user: checkoutSession.user,
          items: checkoutSession.itemsSnapshot,
          shippingAddressSnapshot: checkoutSession.shippingAddressSnapshot,
          billingAddressSnapshot: checkoutSession.billingAddressSnapshot,
          subtotal: checkoutSession.subtotal,
          discountTotal: checkoutSession.discountTotal,
          shippingCharge: checkoutSession.shippingCharge,
          taxAmount: checkoutSession.taxAmount,
          grandTotal: checkoutSession.grandTotal,
          currency: checkoutSession.currency,
          deliveryMethod: checkoutSession.deliveryMethod,
          stockDecremented: !stockConflict,
          appliedOffer: checkoutSession.appliedOffer || null,
          paymentMethod: PAYMENT_METHODS.ONLINE,
          paymentStatus: PAYMENT_STATUSES.PAID,
          paymentDetails: {
            razorpayOrderId: checkoutSession.razorpayOrderId,
            razorpayPaymentId,
            verifiedAt,
            paidAmount: checkoutSession.grandTotal,
            refundStatus: stockConflict ? 'stock-conflict-review' : '',
            refundNote: stockConflict
              ? `Stock unavailable for ${stockResult.failedProductName} during finalization`
              : '',
          },
          orderStatus,
          statusHistory: [
            {
              status: orderStatus,
              changedAt: verifiedAt,
              changedBy: actingUserId || checkoutSession.user,
              note: statusNote,
            },
          ],
          notes: checkoutSession.notes || '',
        },
      ],
      opts,
    )
    const createdOrder = Array.isArray(createdOrderArr)
      ? createdOrderArr[0]
      : createdOrderArr

    await CheckoutSession.findOneAndUpdate(
      { _id: checkoutSession._id },
      {
        $set: {
          status: stockConflict
            ? CHECKOUT_SESSION_STATUSES.STOCK_CONFLICT
            : CHECKOUT_SESSION_STATUSES.PAID,
          razorpayPaymentId,
          order: createdOrder._id,
          failureReason: stockConflict
            ? `Insufficient stock for ${stockResult.failedProductName}`
            : '',
        },
      },
      { new: true, ...opts },
    )

    // Clear cart ONLY after the order record has been persisted
    await Cart.findOneAndUpdate(
      { user: checkoutSession.user },
      { $set: { items: [] } },
      { new: true, ...opts },
    )

    return {
      order: createdOrder,
      alreadyProcessed: false,
      stockConflict,
    }
  }).then(async (result) => {
    if (!result.alreadyProcessed && result.order) {
      await dispatchOrderConfirmationEmail(result.order)
    }
    return result
  })
}

async function dispatchOrderConfirmationEmail(orderDoc) {
  if (!orderDoc) return
  try {
    const customer = await User.findById(orderDoc.user).select(
      'email firstName lastName',
    )
    if (!customer?.email) return
    const customerName = [customer.firstName, customer.lastName]
      .filter(Boolean)
      .join(' ')
    await sendOrderConfirmationEmail({
      to: customer.email,
      customerName: customerName || orderDoc.shippingAddressSnapshot?.fullName || '',
      order: orderDoc,
    })
  } catch (err) {
    if (!env.isTest) {
      console.error('[EMAIL:ORDER_DISPATCH_ERROR]', err?.message || err)
    }
  }
}

export async function verifyAndFinalizePayment(
  userId,
  { razorpayOrderId, razorpayPaymentId, razorpaySignature, checkoutReference },
) {
  const checkoutSession = await CheckoutSession.findOne({ razorpayOrderId })
  if (!checkoutSession) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Checkout session not found')
  }

  // Strictly enforce ownership — never leak another user's payment session
  if (String(checkoutSession.user) !== String(userId)) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Checkout session not found')
  }

  if (
    checkoutReference &&
    String(checkoutReference).trim().toUpperCase() !== checkoutSession.reference
  ) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Checkout reference does not match the payment order',
    )
  }

  const secret = env.razorpay.keySecret
  if (!secret) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      'Payment verification secret is not configured on this server.',
    )
  }

  const isSignatureValid = verifyRazorpaySignature({
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
    signature: razorpaySignature,
    secret,
  })

  if (!isSignatureValid) {
    // Do NOT create order, decrement stock, or clear cart on invalid signature
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Invalid payment signature. Payment could not be verified.',
    )
  }

  // Fast idempotency return before invoking external payment fetch again
  if (checkoutSession.order) {
    const existing = await Order.findById(checkoutSession.order)
    if (existing) {
      return {
        order: existing,
        alreadyProcessed: true,
        stockConflict:
          checkoutSession.status === CHECKOUT_SESSION_STATUSES.STOCK_CONFLICT,
      }
    }
  }

  // Confirm with Razorpay server-side when client exposes payments.fetch
  let fetchedAmountPaise = null
  if (isRazorpayConfigured()) {
    const payment = await fetchRazorpayPayment(razorpayPaymentId)
    if (payment) {
      if (payment.order_id && payment.order_id !== razorpayOrderId) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          'Payment order mismatch detected during gateway verification.',
        )
      }
      if (
        payment.currency &&
        String(payment.currency).toUpperCase() !== checkoutSession.currency
      ) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          'Payment currency mismatch detected during gateway verification.',
        )
      }
      if (
        payment.status &&
        !['captured', 'authorized'].includes(String(payment.status).toLowerCase())
      ) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          `Payment is not in a payable state (status: ${payment.status}).`,
        )
      }
      if (payment.amount !== undefined && payment.amount !== null) {
        fetchedAmountPaise = Number(payment.amount)
      }
    }
  }

  return finalizeVerifiedOnlineSession({
    checkoutSession,
    razorpayPaymentId,
    paidAmountPaise: fetchedAmountPaise,
    verifiedAt: new Date(),
    source: 'client-verify',
    actingUserId: userId,
  })
}

export async function placeCodOrder(userId, payload) {
  if (!env.checkout.enableCod) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Cash on Delivery is currently not available.',
    )
  }

  const summary = await calculateCheckoutSummary(userId, {
    ...payload,
    paymentMethod: PAYMENT_METHODS.COD,
  })

  const now = new Date()
  const checkoutReference = generateCheckoutReference()

  const createdOrder = await executeWithOptionalTransaction(
    async (session, inTransaction) => {
      const opts = session ? { session } : {}
      const stockResult = await atomicDecrementStock(
        summary._internal.itemSnapshots,
        session,
        inTransaction,
      )

      if (!stockResult.ok) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          `Insufficient stock for ${stockResult.failedProductName}. Your cart has not been cleared.`,
        )
      }

      const orderDocArr = await Order.create(
        [
          {
            orderNumber: generateOrderNumber(now),
            checkoutReference,
            user: userId,
            items: summary._internal.itemSnapshots,
            shippingAddressSnapshot: summary.shippingAddress,
            billingAddressSnapshot: summary.billingAddress,
            subtotal: summary.pricing.subtotal,
            discountTotal: summary.pricing.discountTotal,
            shippingCharge: summary.pricing.shippingCharge,
            taxAmount: summary.pricing.taxAmount,
            grandTotal: summary.pricing.grandTotal,
            currency: summary.currency,
            deliveryMethod: summary.deliveryMethod,
            stockDecremented: true,
            appliedOffer: summary._internal.offerId || null,
            paymentMethod: PAYMENT_METHODS.COD,
            paymentStatus: PAYMENT_STATUSES.PENDING,
            orderStatus: ORDER_STATUSES.CONFIRMED,
            statusHistory: [
              {
                status: ORDER_STATUSES.CONFIRMED,
                changedAt: now,
                changedBy: userId,
                note: 'Order placed with Cash on Delivery.',
              },
            ],
            notes: summary.notes || '',
          },
        ],
        opts,
      )

      const orderDoc = Array.isArray(orderDocArr) ? orderDocArr[0] : orderDocArr

      // Clear cart ONLY after order is created cleanly
      await Cart.findOneAndUpdate(
        { user: userId },
        { $set: { items: [] } },
        { new: true, ...opts },
      )

      return orderDoc
    },
  )

  await dispatchOrderConfirmationEmail(createdOrder)
  return createdOrder
}

export async function handleRazorpayWebhook(rawBody, headers = {}) {
  const webhookSecret = env.razorpay.webhookSecret
  if (!webhookSecret) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      'Razorpay webhook secret is not configured on this server.',
    )
  }

  const signature = headers['x-razorpay-signature']
  if (!signature || !verifyWebhookSignature({ rawBody, signature, secret: webhookSecret })) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid webhook signature')
  }

  let parsedPayload
  try {
    const rawStr = Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : String(rawBody)
    parsedPayload = JSON.parse(rawStr)
  } catch {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid webhook JSON payload')
  }

  const payloadHash = sha256Hex(rawBody)
  const eventId =
    String(headers['x-razorpay-event-id'] || '').trim() || `hash:${payloadHash}`
  const eventType = String(parsedPayload?.event || 'unknown')
  const paymentEntity = parsedPayload?.payload?.payment?.entity || null
  const razorpayOrderId = paymentEntity?.order_id || null
  const razorpayPaymentId = paymentEntity?.id || null

  // Idempotency check
  const existingEvent = await WebhookEvent.findOne({ eventId })
  if (existingEvent) {
    return {
      handled: true,
      duplicate: true,
      eventId,
      eventType,
    }
  }

  let status = 'ignored'
  let notes = ''
  let orderId = null

  if (eventType === 'payment.captured' && razorpayOrderId && razorpayPaymentId) {
    const checkoutSession = await CheckoutSession.findOne({ razorpayOrderId })
    if (checkoutSession) {
      const result = await finalizeVerifiedOnlineSession({
        checkoutSession,
        razorpayPaymentId,
        paidAmountPaise:
          paymentEntity.amount !== undefined ? Number(paymentEntity.amount) : null,
        verifiedAt: new Date(),
        source: 'webhook',
      })
      status = 'processed'
      orderId = String(result.order._id)
      notes = result.alreadyProcessed
        ? 'Order already finalized earlier (idempotent reconciliation).'
        : result.stockConflict
          ? 'Order finalized with stock-conflict flag for manual review.'
          : 'Order finalized via webhook.'
    } else {
      status = 'ignored'
      notes = 'No matching checkout session found for order_id.'
    }
  } else if (eventType === 'payment.failed' && razorpayOrderId) {
    const checkoutSession = await CheckoutSession.findOne({ razorpayOrderId })
    if (checkoutSession && checkoutSession.status === CHECKOUT_SESSION_STATUSES.PENDING) {
      await CheckoutSession.findOneAndUpdate(
        { _id: checkoutSession._id },
        {
          $set: {
            status: CHECKOUT_SESSION_STATUSES.FAILED,
            razorpayPaymentId: razorpayPaymentId || null,
            failureReason:
              paymentEntity?.error_description ||
              paymentEntity?.error_reason ||
              'Payment failed at gateway.',
          },
        },
        { new: true },
      )
      status = 'processed'
      notes = 'Checkout session marked as failed; cart and stock left untouched.'
    } else {
      status = 'ignored'
      notes = 'Session not found or already resolved.'
    }
  } else {
    notes = `Ignored unhandled event type: ${eventType}`
  }

  try {
    await WebhookEvent.create({
      eventId,
      eventType,
      razorpayOrderId,
      razorpayPaymentId,
      payloadHash,
      status,
      notes,
      processedAt: new Date(),
    })
  } catch (err) {
    if (err?.code === 11000) {
      return {
        handled: true,
        duplicate: true,
        eventId,
        eventType,
      }
    }
    throw err
  }

  return {
    handled: true,
    duplicate: false,
    eventId,
    eventType,
    status,
    orderId,
  }
}
