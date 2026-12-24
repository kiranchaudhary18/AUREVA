import mongoose from 'mongoose'
import { DISCOUNT_TYPES } from '../constants/enums.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Category from '../models/Category.js'
import Offer from '../models/Offer.js'
import Product from '../models/Product.js'
import { ApiError } from '../utils/ApiError.js'
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js'
import { serializeProduct } from './productService.js'

const POPULATE_FIELDS = [
  {
    path: 'applicableProducts',
    select: 'name slug thumbnail price compareAtPrice isActive',
  },
  {
    path: 'applicableCategories',
    select: 'name slug image isActive',
  },
]

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function isOfferCurrentlyValid(offer, now = new Date()) {
  if (!offer || offer.isActive !== true) return false
  const nowMs = now instanceof Date ? now.getTime() : Number(now)
  const startMs = new Date(offer.startDate).getTime()
  const endMs = new Date(offer.endDate).getTime()
  if (Number.isNaN(nowMs) || Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return false
  }
  return nowMs >= startMs && nowMs <= endMs
}

function serializeActiveRef(ref, extraFields) {
  if (!ref) return null
  if (typeof ref === 'object' && ref._id) {
    if (ref.isActive === false) return null
    const out = { id: String(ref._id), name: ref.name, slug: ref.slug }
    for (const key of extraFields) {
      if (ref[key] !== undefined) out[key] = ref[key]
    }
    return out
  }
  return { id: String(ref) }
}

/**
 * Public offer serializer — intentionally exposes NO coupon codes and NO
 * internal administrative/Mongoose metadata.
 */
export function serializeOffer(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  const applicableProducts = (obj.applicableProducts || [])
    .map((p) => serializeActiveRef(p, ['thumbnail', 'price', 'compareAtPrice']))
    .filter(Boolean)
  const applicableCategories = (obj.applicableCategories || [])
    .map((c) => serializeActiveRef(c, ['image']))
    .filter(Boolean)

  return {
    id: String(obj._id),
    title: obj.title,
    slug: obj.slug,
    subtitle: obj.subtitle || '',
    description: obj.description || '',
    discountLabel: obj.discountLabel,
    bannerImage: obj.bannerImage || '',
    thumbnail: obj.thumbnail || obj.bannerImage || '',
    applicableProducts,
    applicableCategories,
    discountType: obj.discountType,
    discountValue: obj.discountValue,
    maximumDiscount: obj.maximumDiscount ?? null,
    minimumOrderAmount: obj.minimumOrderAmount ?? 0,
    startDate: obj.startDate,
    endDate: obj.endDate,
    priority: obj.priority ?? 1,
    displayFrequency: obj.displayFrequency || 'page-load',
    ctaText: obj.ctaText || 'Claim Offer',
    terms: obj.terms || [],
  }
}

/**
 * Reusable server-side offer discount calculator prepared for future Checkout/Cart use.
 *
 * Strictly uses database product prices inside `items` (`[{ product, quantity }]`) —
 * never trusts frontend-supplied prices or discount amounts.
 */
export function calculateOfferDiscount({ offer, items = [], now = new Date() }) {
  if (!isOfferCurrentlyValid(offer, now)) {
    return {
      eligible: false,
      discountAmount: 0,
      eligibleSubtotal: 0,
      orderSubtotal: 0,
      eligibleProductIds: [],
      reason: 'Offer is inactive, has not started, or has expired.',
    }
  }

  if (!Array.isArray(items) || items.length === 0) {
    return {
      eligible: false,
      discountAmount: 0,
      eligibleSubtotal: 0,
      orderSubtotal: 0,
      eligibleProductIds: [],
      reason: 'No items provided for discount evaluation.',
    }
  }

  const productIdSet = new Set(
    (offer.applicableProducts || []).map((p) =>
      String(typeof p === 'object' && p?._id ? p._id : p),
    ),
  )
  const categoryIdSet = new Set(
    (offer.applicableCategories || []).map((c) =>
      String(typeof c === 'object' && c?._id ? c._id : c),
    ),
  )
  const hasRestrictions = productIdSet.size > 0 || categoryIdSet.size > 0

  let orderSubtotal = 0
  let eligibleSubtotal = 0
  const eligibleProductIds = []

  for (const entry of items) {
    const product = entry?.product
    const quantity = Number(entry?.quantity || 0)
    if (!product || product.isActive === false || !Number.isFinite(quantity) || quantity <= 0) {
      continue
    }

    const unitPrice = Number(product.price)
    if (!Number.isFinite(unitPrice) || unitPrice < 0) continue

    const lineTotal = unitPrice * quantity
    orderSubtotal += lineTotal

    const prodId = String(product._id || product.id)
    const catId = product.category
      ? String(product.category._id || product.category)
      : null
    const subCatId = product.subcategory
      ? String(product.subcategory._id || product.subcategory)
      : null

    const isEligibleItem =
      !hasRestrictions ||
      productIdSet.has(prodId) ||
      (catId && categoryIdSet.has(catId)) ||
      (subCatId && categoryIdSet.has(subCatId))

    if (isEligibleItem) {
      eligibleSubtotal += lineTotal
      eligibleProductIds.push(prodId)
    }
  }

  if (eligibleSubtotal <= 0) {
    return {
      eligible: false,
      discountAmount: 0,
      eligibleSubtotal: 0,
      orderSubtotal,
      eligibleProductIds: [],
      reason: 'None of the provided items are eligible for this offer.',
    }
  }

  const minOrder = Number(offer.minimumOrderAmount || 0)
  if (minOrder > 0 && eligibleSubtotal < minOrder) {
    return {
      eligible: false,
      discountAmount: 0,
      eligibleSubtotal,
      orderSubtotal,
      eligibleProductIds,
      reason: `Eligible items subtotal must be at least ${minOrder} to qualify.`,
    }
  }

  let rawDiscount = 0
  if (offer.discountType === DISCOUNT_TYPES.PERCENTAGE) {
    rawDiscount = Math.round((eligibleSubtotal * Number(offer.discountValue || 0)) / 100)
  } else if (offer.discountType === DISCOUNT_TYPES.FIXED) {
    rawDiscount = Number(offer.discountValue || 0)
  }

  if (
    offer.maximumDiscount !== null &&
    offer.maximumDiscount !== undefined &&
    Number.isFinite(Number(offer.maximumDiscount))
  ) {
    rawDiscount = Math.min(rawDiscount, Number(offer.maximumDiscount))
  }

  // Never allow discount to exceed the eligible item subtotal
  const discountAmount = Math.max(0, Math.min(rawDiscount, eligibleSubtotal))

  return {
    eligible: true,
    discountAmount,
    eligibleSubtotal,
    orderSubtotal,
    eligibleProductIds,
    reason: null,
  }
}

async function resolveCategoryId(value) {
  if (!value) return null
  const trimmed = String(value).trim()
  if (mongoose.Types.ObjectId.isValid(trimmed)) return trimmed
  const doc = await Category.findOne({ slug: trimmed.toLowerCase(), isActive: true }).select('_id')
  return doc ? doc._id : null
}

async function resolveProductId(value) {
  if (!value) return null
  const trimmed = String(value).trim()
  if (mongoose.Types.ObjectId.isValid(trimmed)) return trimmed
  const doc = await Product.findOne({ slug: trimmed.toLowerCase(), isActive: true }).select('_id')
  return doc ? doc._id : null
}

export async function listActiveOffers(query, now = new Date()) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  const filter = {
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  }

  if (query.category) {
    const catId = await resolveCategoryId(query.category)
    if (!catId) {
      return {
        offers: [],
        pagination: {
          currentPage: page,
          limit,
          totalOffers: 0,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      }
    }
    filter.applicableCategories = catId
  }

  if (query.product) {
    const prodId = await resolveProductId(query.product)
    if (!prodId) {
      return {
        offers: [],
        pagination: {
          currentPage: page,
          limit,
          totalOffers: 0,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      }
    }
    filter.applicableProducts = prodId
  }

  if (query.search) {
    const safeSearch = escapeRegex(query.search.trim())
    const pattern = { $regex: safeSearch, $options: 'i' }
    filter.$or = [{ title: pattern }, { subtitle: pattern }, { description: pattern }]
  }

  const sort =
    query.sort === 'newest' ? { createdAt: -1 } : { priority: 1, createdAt: -1 }

  const [docs, totalOffers] = await Promise.all([
    Offer.find(filter)
      .populate(POPULATE_FIELDS)
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Offer.countDocuments(filter),
  ])

  const totalPages = totalOffers === 0 ? 0 : Math.ceil(totalOffers / limit)

  return {
    offers: docs.map(serializeOffer),
    pagination: {
      currentPage: page,
      limit,
      totalOffers,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0,
    },
  }
}

export async function getFeaturedOffers(limit = 6, now = new Date()) {
  const { limit: safeLimit } = parsePagination({ page: 1, limit })
  const docs = await Offer.find({
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  })
    .populate(POPULATE_FIELDS)
    .sort({ priority: 1, createdAt: -1 })
    .limit(safeLimit)

  return docs.map(serializeOffer)
}

export async function getOfferBySlug(slug, now = new Date()) {
  const normalizedSlug = String(slug || '').trim().toLowerCase()
  const doc = await Offer.findOne({
    slug: normalizedSlug,
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  }).populate(POPULATE_FIELDS)

  if (!doc) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Offer not found or no longer active')
  }

  return serializeOffer(doc)
}

export async function getOfferProducts(slug, query, now = new Date()) {
  const normalizedSlug = String(slug || '').trim().toLowerCase()
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  const offer = await Offer.findOne({
    slug: normalizedSlug,
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  }).select('_id title slug discountLabel applicableProducts applicableCategories')

  if (!offer) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Offer not found or no longer active')
  }

  const orConditions = []
  if (offer.applicableProducts?.length > 0) {
    orConditions.push({ _id: { $in: offer.applicableProducts } })
  }
  if (offer.applicableCategories?.length > 0) {
    orConditions.push({ category: { $in: offer.applicableCategories } })
    orConditions.push({ subcategory: { $in: offer.applicableCategories } })
  }

  if (orConditions.length === 0) {
    return {
      offer: {
        id: String(offer._id),
        title: offer.title,
        slug: offer.slug,
        discountLabel: offer.discountLabel,
      },
      products: [],
      pagination: buildPaginationMeta({ page, limit, total: 0 }),
    }
  }

  const filter = {
    isActive: true,
    $or: orConditions,
  }

  if (query.category) {
    const catId = await resolveCategoryId(query.category)
    if (!catId) {
      return {
        offer: {
          id: String(offer._id),
          title: offer.title,
          slug: offer.slug,
          discountLabel: offer.discountLabel,
        },
        products: [],
        pagination: buildPaginationMeta({ page, limit, total: 0 }),
      }
    }
    filter.category = catId
  }

  if (query.search) {
    const safeSearch = escapeRegex(query.search.trim().replace(/\s+/g, ' '))
    const pattern = { $regex: safeSearch, $options: 'i' }
    filter.$and = [
      {
        $or: [
          { name: pattern },
          { description: pattern },
          { sku: pattern },
          { tags: pattern },
          { material: pattern },
        ],
      },
    ]
  }

  let sort = { isFeatured: -1, createdAt: -1 }
  switch (query.sort) {
    case 'newest':
      sort = { createdAt: -1 }
      break
    case 'price-low-to-high':
    case 'price-asc':
      sort = { price: 1, createdAt: -1 }
      break
    case 'price-high-to-low':
    case 'price-desc':
      sort = { price: -1, createdAt: -1 }
      break
    case 'rating':
      sort = { averageRating: -1, reviewCount: -1 }
      break
    default:
      break
  }

  const productPopulate = [
    { path: 'category', select: 'name slug' },
    { path: 'subcategory', select: 'name slug' },
  ]

  const [docs, total] = await Promise.all([
    Product.find(filter)
      .populate(productPopulate)
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ])

  return {
    offer: {
      id: String(offer._id),
      title: offer.title,
      slug: offer.slug,
      discountLabel: offer.discountLabel,
    },
    products: docs.map(serializeProduct),
    pagination: buildPaginationMeta({ page, limit, total }),
  }
}

async function assertReferencesExist({ applicableProducts, applicableCategories }) {
  if (Array.isArray(applicableProducts) && applicableProducts.length > 0) {
    const found = await Product.find({ _id: { $in: applicableProducts } }).select('_id')
    if (found.length !== applicableProducts.length) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        'One or more referenced products do not exist',
      )
    }
  }
  if (Array.isArray(applicableCategories) && applicableCategories.length > 0) {
    const found = await Category.find({ _id: { $in: applicableCategories } }).select('_id')
    if (found.length !== applicableCategories.length) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        'One or more referenced categories do not exist',
      )
    }
  }
}

export async function createOffer(payload) {
  const existing = await Offer.findOne({ slug: payload.slug }).select('_id')
  if (existing) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      'An offer with this slug already exists',
    )
  }

  await assertReferencesExist(payload)

  const created = await Offer.create(payload)
  const populated = await Offer.findById(created._id).populate(POPULATE_FIELDS)
  return serializeOffer(populated || created)
}

export async function updateOffer(id, updates) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid offer ID')
  }

  const current = await Offer.findById(id)
  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Offer not found')
  }

  if (updates.slug) {
    const dup = await Offer.findOne({
      _id: { $ne: id },
      slug: updates.slug,
    }).select('_id')
    if (dup) {
      throw new ApiError(
        HTTP_STATUS.CONFLICT,
        'Another offer with this slug already exists',
      )
    }
  }

  const effectiveType = updates.discountType ?? current.discountType
  const effectiveValue = updates.discountValue ?? current.discountValue
  if (effectiveType === DISCOUNT_TYPES.PERCENTAGE && effectiveValue > 100) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Percentage discount value cannot exceed 100',
    )
  }

  const effectiveStart = new Date(updates.startDate ?? current.startDate)
  const effectiveEnd = new Date(updates.endDate ?? current.endDate)
  if (effectiveEnd.getTime() < effectiveStart.getTime()) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'endDate must be on or after startDate',
    )
  }

  await assertReferencesExist(updates)

  const updated = await Offer.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true },
  ).populate(POPULATE_FIELDS)

  return serializeOffer(updated)
}

export async function deactivateOffer(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid offer ID')
  }

  const updated = await Offer.findByIdAndUpdate(
    id,
    { $set: { isActive: false } },
    { new: true },
  ).populate(POPULATE_FIELDS)

  if (!updated) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Offer not found')
  }

  return serializeOffer(updated)
}
