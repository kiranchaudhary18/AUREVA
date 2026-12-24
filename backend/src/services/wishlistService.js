import mongoose from 'mongoose'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Product from '../models/Product.js'
import Wishlist from '../models/Wishlist.js'
import { ApiError } from '../utils/ApiError.js'
import { addItemToCart } from './cartService.js'

const WISHLIST_PRODUCT_SELECT =
  'name slug thumbnail images price compareAtPrice category stock isFeatured isNewArrival isActive availableColors material'

function serializeCategoryRef(ref) {
  if (!ref) return null
  if (typeof ref === 'object' && ref._id) {
    return {
      id: String(ref._id),
      name: ref.name,
      slug: ref.slug,
    }
  }
  return { id: String(ref) }
}

function serializeWishlist(wishlistDoc) {
  if (!wishlistDoc) {
    return {
      wishlistId: null,
      items: [],
      itemCount: 0,
      updatedAt: null,
    }
  }

  const rawProducts = Array.isArray(wishlistDoc.products)
    ? wishlistDoc.products
    : []
  const items = []

  for (const prod of rawProducts) {
    // Skip deleted or inactive products cleanly without exposing stale items
    if (!prod || typeof prod !== 'object' || !prod._id || prod.isActive === false) {
      continue
    }

    items.push({
      productId: String(prod._id),
      name: prod.name,
      slug: prod.slug,
      thumbnail: prod.thumbnail || prod.images?.[0] || '',
      images: prod.images || [],
      price: prod.price,
      compareAtPrice: prod.compareAtPrice ?? null,
      category: serializeCategoryRef(prod.category),
      stock: prod.stock ?? 0,
      inStock: (prod.stock ?? 0) > 0,
      isFeatured: Boolean(prod.isFeatured),
      isNewArrival: Boolean(prod.isNewArrival),
      addedAt: wishlistDoc.updatedAt || wishlistDoc.createdAt || null,
    })
  }

  return {
    wishlistId: String(wishlistDoc._id),
    items,
    itemCount: items.length,
    updatedAt: wishlistDoc.updatedAt || null,
  }
}

async function loadPopulatedWishlist(userId) {
  return Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    select: WISHLIST_PRODUCT_SELECT,
    populate: { path: 'category', select: 'name slug' },
  })
}

export async function getWishlistForUser(userId) {
  const wishlist = await loadPopulatedWishlist(userId)
  return serializeWishlist(wishlist)
}

export async function addProductToWishlist(userId, productId) {
  const product = await Product.findOne({ _id: productId, isActive: true }).select(
    '_id name',
  )
  if (!product) {
    throw new ApiError(
      HTTP_STATUS.NOT_FOUND,
      'Product not found or is currently unavailable',
    )
  }

  let wishlist = await Wishlist.findOne({ user: userId })
  if (!wishlist) {
    wishlist = new Wishlist({ user: userId, products: [] })
  }

  const alreadySaved = wishlist.products.some(
    (id) => String(id) === String(product._id),
  )
  if (alreadySaved) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      `${product.name} is already in your wishlist`,
    )
  }

  wishlist.products.push(product._id)
  await wishlist.save()

  const populated = await loadPopulatedWishlist(userId)
  return serializeWishlist(populated)
}

export async function removeProductFromWishlist(userId, productId) {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid product ID')
  }

  const wishlist = await Wishlist.findOne({ user: userId })
  if (!wishlist) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Wishlist not found')
  }

  const initialLength = wishlist.products.length
  wishlist.products = wishlist.products.filter(
    (id) => String(id) !== String(productId),
  )
  if (wishlist.products.length === initialLength) {
    throw new ApiError(
      HTTP_STATUS.NOT_FOUND,
      'Product is not in your wishlist',
    )
  }

  await wishlist.save()
  const populated = await loadPopulatedWishlist(userId)
  return serializeWishlist(populated)
}

export async function clearUserWishlist(userId) {
  const wishlist = await Wishlist.findOne({ user: userId })
  if (!wishlist) {
    return serializeWishlist(null)
  }

  wishlist.products = []
  await wishlist.save()
  return serializeWishlist(wishlist)
}

export async function checkProductInWishlist(userId, productId) {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid product ID')
  }

  const wishlist = await Wishlist.findOne({ user: userId }).select('products')
  const isWishlisted = Boolean(
    wishlist &&
      wishlist.products.some((id) => String(id) === String(productId)),
  )

  return {
    productId: String(productId),
    isWishlisted,
  }
}

/**
 * Moves a saved wishlist product into the user's cart by reusing Step 9's cartService.
 * Only removes the product from the wishlist AFTER addItemToCart succeeds —
 * if stock or availability checks fail, the item stays safely saved.
 */
export async function moveWishlistItemToCart(userId, productId, options = {}) {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid product ID')
  }

  const wishlist = await Wishlist.findOne({ user: userId })
  if (!wishlist) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Wishlist not found')
  }

  const existsInWishlist = wishlist.products.some(
    (id) => String(id) === String(productId),
  )
  if (!existsInWishlist) {
    throw new ApiError(
      HTTP_STATUS.NOT_FOUND,
      'Product is not in your wishlist',
    )
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  }).select('_id availableColors')
  if (!product) {
    throw new ApiError(
      HTTP_STATUS.NOT_FOUND,
      'Product not found or is currently unavailable',
    )
  }

  const defaultColor =
    options.selectedColor !== undefined
      ? options.selectedColor
      : product.availableColors?.[0]?.name || ''

  // Reuses Step 9 cart validation, variant merging, stock checks, and totals calculation
  const cart = await addItemToCart(userId, {
    productId: String(product._id),
    quantity: options.quantity ?? 1,
    selectedColor: defaultColor,
    selectedMaterial: options.selectedMaterial || '',
  })

  // Remove from wishlist only after cart addition succeeded
  wishlist.products = wishlist.products.filter(
    (id) => String(id) !== String(productId),
  )
  await wishlist.save()

  const populatedWishlist = await loadPopulatedWishlist(userId)
  return {
    cart,
    wishlist: serializeWishlist(populatedWishlist),
  }
}

/**
 * Merges guest wishlist identifiers into the authenticated user's MongoDB wishlist.
 * - Accepts productId (ObjectId) or slug.
 * - Strictly preserves existing account wishlist items and deduplicates cleanly.
 * - Skips deleted/inactive products safely without failing the merge.
 * - 100% idempotent when retried.
 */
export async function mergeGuestWishlistItems(userId, guestItems = []) {
  if (!Array.isArray(guestItems) || guestItems.length === 0) {
    const wishlist = await getWishlistForUser(userId)
    return {
      wishlist,
      mergedCount: 0,
      alreadySavedCount: 0,
      skippedItems: [],
    }
  }

  const objectIds = []
  const slugs = []
  for (const entry of guestItems) {
    const rawId = String(
      typeof entry === 'string' ? entry : entry.productId || '',
    ).trim()
    const rawSlug = String(
      typeof entry === 'object' && entry ? entry.slug || '' : '',
    )
      .trim()
      .toLowerCase()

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
      ? await Product.find({ isActive: true, $or: orClauses }).select('_id slug')
      : []

  const byId = new Map()
  const bySlug = new Map()
  for (const prod of activeProducts) {
    byId.set(String(prod._id), prod)
    if (prod.slug) bySlug.set(String(prod.slug).toLowerCase(), prod)
  }

  let wishlist = await Wishlist.findOne({ user: userId })
  if (!wishlist) {
    wishlist = new Wishlist({ user: userId, products: [] })
  }

  const existingIdSet = new Set(wishlist.products.map((id) => String(id)))
  let mergedCount = 0
  let alreadySavedCount = 0
  const mergedKeys = []
  const skippedItems = []

  for (const entry of guestItems) {
    const rawId = String(
      typeof entry === 'string' ? entry : entry.productId || '',
    ).trim()
    const rawSlug = String(
      typeof entry === 'object' && entry ? entry.slug || '' : '',
    )
      .trim()
      .toLowerCase()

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

    const pid = String(product._id)
    if (existingIdSet.has(pid)) {
      alreadySavedCount += 1
      mergedKeys.push(pid, String(product.slug || '').toLowerCase())
      if (rawId) mergedKeys.push(rawId)
      if (rawSlug) mergedKeys.push(rawSlug)
      continue
    }

    existingIdSet.add(pid)
    wishlist.products.push(product._id)
    mergedCount += 1
    mergedKeys.push(pid, String(product.slug || '').toLowerCase())
    if (rawId) mergedKeys.push(rawId)
    if (rawSlug) mergedKeys.push(rawSlug)
  }

  if (mergedCount > 0) {
    await wishlist.save()
  }

  const populated = await loadPopulatedWishlist(userId)
  return {
    wishlist: serializeWishlist(populated),
    mergedCount,
    alreadySavedCount,
    mergedKeys: Array.from(new Set(mergedKeys.filter(Boolean))),
    skippedItems,
  }
}
