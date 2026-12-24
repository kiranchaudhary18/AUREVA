import mongoose from 'mongoose'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Cart from '../models/Cart.js'
import Offer from '../models/Offer.js'
import Product from '../models/Product.js'
import { ApiError } from '../utils/ApiError.js'
import { calculateOfferDiscount } from './offerService.js'

const CART_PRODUCT_SELECT =
  'name slug sku price compareAtPrice stock thumbnail images category subcategory material availableColors isActive'

function normalizeVariant(value) {
  return String(value || '').trim().toLowerCase()
}

function sameVariant(item, { productId, selectedColor, selectedMaterial }) {
  const itemProdId = String(
    typeof item.product === 'object' && item.product?._id
      ? item.product._id
      : item.product,
  )
  return (
    itemProdId === String(productId) &&
    normalizeVariant(item.selectedColor) === normalizeVariant(selectedColor) &&
    normalizeVariant(item.selectedMaterial) === normalizeVariant(selectedMaterial)
  )
}

function validateRequestedColor(product, selectedColor) {
  if (!selectedColor) return ''
  const colors = Array.isArray(product.availableColors) ? product.availableColors : []
  if (colors.length === 0) return selectedColor.trim()

  const matched = colors.find(
    (c) => normalizeVariant(c.name) === normalizeVariant(selectedColor),
  )
  if (!matched) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Color "${selectedColor}" is not available for ${product.name}`,
    )
  }
  return matched.name
}

async function getEligibleOffersPreview(payableItems) {
  if (payableItems.length === 0) return []
  const now = new Date()

  const activeOffers = await Offer.find({
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  }).sort({ priority: 1, createdAt: -1 })

  const eligibleOffers = []
  for (const offer of activeOffers) {
    const evaluation = calculateOfferDiscount({
      offer,
      items: payableItems,
      now,
    })
    if (evaluation.eligible && evaluation.discountAmount > 0) {
      eligibleOffers.push({
        id: String(offer._id),
        title: offer.title,
        slug: offer.slug,
        discountLabel: offer.discountLabel,
        discountType: offer.discountType,
        discountValue: offer.discountValue,
        minimumOrderAmount: offer.minimumOrderAmount ?? 0,
        eligibleSubtotal: evaluation.eligibleSubtotal,
        potentialDiscount: evaluation.discountAmount,
      })
    }
  }
  return eligibleOffers
}

/**
 * Computes authoritative cart totals strictly from live database product prices.
 * Never trusts cached or frontend-submitted prices/totals.
 */
export async function buildCartResponse(cartDoc) {
  const rawItems = cartDoc?.items || []
  const serializedItems = []
  const payableItemsForOffers = []

  let cartSubtotal = 0
  let totalQuantity = 0

  for (const item of rawItems) {
    const product =
      item.product && typeof item.product === 'object' && item.product._id
        ? item.product
        : null

    const isAvailable = Boolean(product && product.isActive !== false)
    const unitPrice = isAvailable ? Number(product.price) : 0
    const availableStock = isAvailable ? Number(product.stock || 0) : 0
    const quantity = Number(item.quantity || 0)
    const isInStock = isAvailable && availableStock > 0
    const hasSufficientStock = isAvailable && quantity <= availableStock
    const itemSubtotal = isAvailable ? unitPrice * quantity : 0

    if (isAvailable) {
      cartSubtotal += itemSubtotal
      payableItemsForOffers.push({ product, quantity })
    }
    totalQuantity += quantity

    serializedItems.push({
      itemId: String(item._id),
      productId: product ? String(product._id) : String(item.product),
      product: product
        ? {
            id: String(product._id),
            name: product.name,
            slug: product.slug,
            sku: product.sku,
            image: product.thumbnail || product.images?.[0] || '',
            price: unitPrice,
            compareAtPrice: product.compareAtPrice ?? null,
            material: product.material || '',
            stock: availableStock,
            isActive: Boolean(product.isActive),
          }
        : null,
      selectedColor: item.selectedColor || '',
      selectedMaterial: item.selectedMaterial || '',
      quantity,
      unitPrice,
      availableStock,
      itemSubtotal,
      isAvailable,
      isInStock,
      hasSufficientStock,
      availabilityMessage: !isAvailable
        ? 'This product is no longer available and should be removed.'
        : !isInStock
          ? 'Currently out of stock.'
          : !hasSufficientStock
            ? `Only ${availableStock} unit(s) currently available.`
            : null,
    })
  }

  const eligibleOffers = await getEligibleOffersPreview(payableItemsForOffers)

  return {
    cartId: cartDoc?._id ? String(cartDoc._id) : null,
    items: serializedItems,
    summary: {
      distinctItemCount: serializedItems.length,
      totalQuantity,
      cartSubtotal,
      // Promotional offers are shown as eligible options and never auto-deducted here
      appliedOfferDiscount: 0,
      estimatedTotal: cartSubtotal,
    },
    eligibleOffers,
    updatedAt: cartDoc?.updatedAt || null,
  }
}

async function loadPopulatedCart(userId) {
  return Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: CART_PRODUCT_SELECT,
  })
}

export async function getCartForUser(userId) {
  const cart = await loadPopulatedCart(userId)
  return buildCartResponse(cart)
}

export async function addItemToCart(
  userId,
  { productId, quantity = 1, selectedColor = '', selectedMaterial = '' },
) {
  const product = await Product.findOne({ _id: productId, isActive: true }).select(
    CART_PRODUCT_SELECT,
  )
  if (!product) {
    throw new ApiError(
      HTTP_STATUS.NOT_FOUND,
      'Product not found or is currently unavailable',
    )
  }

  if (product.stock <= 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `${product.name} is currently out of stock`,
    )
  }

  const canonicalColor = validateRequestedColor(product, selectedColor)
  const cleanMaterial = selectedMaterial.trim()

  let cart = await Cart.findOne({ user: userId })
  if (!cart) {
    cart = new Cart({ user: userId, items: [] })
  }

  const existingItem = cart.items.find((item) =>
    sameVariant(item, {
      productId: product._id,
      selectedColor: canonicalColor,
      selectedMaterial: cleanMaterial,
    }),
  )

  const targetQty = existingItem ? existingItem.quantity + quantity : quantity
  if (targetQty > product.stock) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Insufficient stock for ${product.name}. Only ${product.stock} unit(s) available.`,
    )
  }

  if (existingItem) {
    existingItem.quantity = targetQty
  } else {
    cart.items.push({
      product: product._id,
      quantity: targetQty,
      selectedColor: canonicalColor,
      selectedMaterial: cleanMaterial,
    })
  }

  await cart.save()
  const populated = await loadPopulatedCart(userId)
  return buildCartResponse(populated)
}

export async function updateCartItem(userId, itemId, updates) {
  if (!mongoose.Types.ObjectId.isValid(itemId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid cart item ID')
  }

  const cart = await Cart.findOne({ user: userId })
  if (!cart) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Cart not found')
  }

  const item = cart.items.find((entry) => String(entry._id) === String(itemId))
  if (!item) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Cart item not found')
  }

  const product = await Product.findOne({
    _id: item.product,
    isActive: true,
  }).select(CART_PRODUCT_SELECT)

  if (!product) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'This product is no longer available',
    )
  }

  const nextColor =
    updates.selectedColor !== undefined
      ? validateRequestedColor(product, updates.selectedColor)
      : item.selectedColor
  const nextMaterial =
    updates.selectedMaterial !== undefined
      ? updates.selectedMaterial.trim()
      : item.selectedMaterial
  const nextQty = updates.quantity !== undefined ? updates.quantity : item.quantity

  // Check if updated variant matches another existing line item in this user's cart
  const mergeTarget = cart.items.find(
    (entry) =>
      String(entry._id) !== String(item._id) &&
      sameVariant(entry, {
        productId: item.product,
        selectedColor: nextColor,
        selectedMaterial: nextMaterial,
      }),
  )

  const combinedQty = mergeTarget ? mergeTarget.quantity + nextQty : nextQty
  if (combinedQty > product.stock) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Insufficient stock for ${product.name}. Only ${product.stock} unit(s) available.`,
    )
  }

  if (mergeTarget) {
    mergeTarget.quantity = combinedQty
    cart.items = cart.items.filter(
      (entry) => String(entry._id) !== String(item._id),
    )
  } else {
    item.quantity = nextQty
    item.selectedColor = nextColor
    item.selectedMaterial = nextMaterial
  }

  await cart.save()
  const populated = await loadPopulatedCart(userId)
  return buildCartResponse(populated)
}

export async function removeCartItem(userId, itemId) {
  if (!mongoose.Types.ObjectId.isValid(itemId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid cart item ID')
  }

  const cart = await Cart.findOne({ user: userId })
  if (!cart) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Cart not found')
  }

  const initialLength = cart.items.length
  cart.items = cart.items.filter((entry) => String(entry._id) !== String(itemId))
  if (cart.items.length === initialLength) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Cart item not found')
  }

  await cart.save()
  const populated = await loadPopulatedCart(userId)
  return buildCartResponse(populated)
}

export async function clearUserCart(userId) {
  const cart = await Cart.findOne({ user: userId })
  if (!cart) {
    return buildCartResponse(null)
  }

  cart.items = []
  await cart.save()
  return buildCartResponse(cart)
}

/**
 * Merges guest cart items into the authenticated user's persistent MongoDB cart.
 * - Accepts productId (ObjectId) or slug.
 * - Combines quantities for matching (product, selectedColor, selectedMaterial) variants.
 * - Preserves separate line items for different variants and preserves existing account items.
 * - Clamps quantities to live DB stock and never trusts frontend prices.
 * - Safely skips deleted, inactive, or out-of-stock items and reports them.
 */
export async function mergeGuestCartItems(userId, guestItems = []) {
  if (!Array.isArray(guestItems) || guestItems.length === 0) {
    const cart = await getCartForUser(userId)
    return { cart, mergedCount: 0, skippedItems: [] }
  }

  const objectIds = []
  const slugs = []
  for (const entry of guestItems) {
    const rawId = String(entry.productId || '').trim()
    const rawSlug = String(entry.slug || '').trim().toLowerCase()
    if (mongoose.Types.ObjectId.isValid(rawId)) {
      objectIds.push(rawId)
    } else if (rawId) {
      slugs.push(rawId.toLowerCase())
    }
    if (rawSlug) slugs.push(rawSlug)
  }

  const orClauses = []
  if (objectIds.length > 0) orClauses.push({ _id: { $in: objectIds } })
  if (slugs.length > 0) orClauses.push({ slug: { $in: slugs } })

  const activeProducts =
    orClauses.length > 0
      ? await Product.find({ isActive: true, $or: orClauses }).select(
          CART_PRODUCT_SELECT,
        )
      : []

  const byId = new Map()
  const bySlug = new Map()
  for (const prod of activeProducts) {
    byId.set(String(prod._id), prod)
    if (prod.slug) bySlug.set(String(prod.slug).toLowerCase(), prod)
  }

  let cart = await Cart.findOne({ user: userId })
  if (!cart) {
    cart = new Cart({ user: userId, items: [] })
  }

  let mergedCount = 0
  let modified = false
  const mergedKeys = []
  const skippedItems = []

  for (const entry of guestItems) {
    const rawId = String(entry.productId || '').trim()
    const rawSlug = String(entry.slug || '').trim().toLowerCase()
    const product =
      byId.get(rawId) ||
      bySlug.get(rawSlug) ||
      bySlug.get(rawId.toLowerCase()) ||
      null

    if (!product) {
      skippedItems.push({
        productId: rawId || rawSlug,
        reason: 'Product is no longer available.',
      })
      continue
    }

    const availableStock = Number(product.stock || 0)
    if (availableStock <= 0) {
      skippedItems.push({
        productId: String(product._id),
        name: product.name,
        reason: 'Currently out of stock.',
      })
      continue
    }

    let canonicalColor = ''
    if (entry.selectedColor) {
      const colors = Array.isArray(product.availableColors)
        ? product.availableColors
        : []
      const matched = colors.find(
        (c) => normalizeVariant(c.name) === normalizeVariant(entry.selectedColor),
      )
      canonicalColor = matched ? matched.name : colors.length === 0 ? entry.selectedColor.trim() : colors[0].name
    }
    const cleanMaterial = String(entry.selectedMaterial || '').trim()
    const qtyToAdd = Math.max(1, Math.min(99, Number(entry.quantity || 1)))

    const existingItem = cart.items.find((item) =>
      sameVariant(item, {
        productId: product._id,
        selectedColor: canonicalColor,
        selectedMaterial: cleanMaterial,
      }),
    )

    if (existingItem) {
      const prevQty = existingItem.quantity
      const nextQty = Math.min(availableStock, prevQty + qtyToAdd)
      if (nextQty !== prevQty) {
        existingItem.quantity = nextQty
        modified = true
      }
      if (prevQty + qtyToAdd > availableStock) {
        skippedItems.push({
          productId: String(product._id),
          name: product.name,
          reason: `Quantity adjusted to available stock (${availableStock}).`,
        })
      }
      mergedCount += 1
      mergedKeys.push(String(product._id), String(product.slug || '').toLowerCase())
      if (rawId) mergedKeys.push(rawId)
      if (rawSlug) mergedKeys.push(rawSlug)
    } else {
      const safeQty = Math.min(availableStock, qtyToAdd)
      cart.items.push({
        product: product._id,
        quantity: safeQty,
        selectedColor: canonicalColor,
        selectedMaterial: cleanMaterial,
      })
      if (qtyToAdd > availableStock) {
        skippedItems.push({
          productId: String(product._id),
          name: product.name,
          reason: `Quantity adjusted to available stock (${availableStock}).`,
        })
      }
      modified = true
      mergedCount += 1
      mergedKeys.push(String(product._id), String(product.slug || '').toLowerCase())
      if (rawId) mergedKeys.push(rawId)
      if (rawSlug) mergedKeys.push(rawSlug)
    }
  }

  if (modified) {
    await cart.save()
  }

  const populated = await loadPopulatedCart(userId)
  return {
    cart: await buildCartResponse(populated),
    mergedCount,
    mergedKeys: Array.from(new Set(mergedKeys.filter(Boolean))),
    skippedItems,
  }
}
