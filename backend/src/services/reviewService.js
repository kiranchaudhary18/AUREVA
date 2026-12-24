import mongoose from 'mongoose'
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  REVIEW_STATUSES,
} from '../constants/enums.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import Review from '../models/Review.js'
import { ApiError } from '../utils/ApiError.js'
import { parsePagination } from '../utils/pagination.js'

function formatReviewerDisplayName(userObj) {
  if (!userObj || typeof userObj !== 'object') return 'AUREVA Client'
  const first = String(userObj.firstName || '').trim()
  const last = String(userObj.lastName || '').trim()
  if (!first) return 'AUREVA Client'
  if (!last) return first
  return `${first} ${last[0].toUpperCase()}.`
}

function serializePublicReview(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  return {
    id: String(obj._id),
    productId: String(
      typeof obj.product === 'object' && obj.product?._id
        ? obj.product._id
        : obj.product,
    ),
    reviewerName: formatReviewerDisplayName(obj.user),
    rating: obj.rating,
    title: obj.title || '',
    comment: obj.comment,
    images: Array.isArray(obj.images) ? obj.images : [],
    isVerifiedPurchase: Boolean(obj.isVerifiedPurchase),
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
  }
}

function serializeOwnReview(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  return {
    id: String(obj._id),
    productId: String(
      typeof obj.product === 'object' && obj.product?._id
        ? obj.product._id
        : obj.product,
    ),
    rating: obj.rating,
    title: obj.title || '',
    comment: obj.comment,
    images: Array.isArray(obj.images) ? obj.images : [],
    isVerifiedPurchase: Boolean(obj.isVerifiedPurchase),
    status: obj.status || (obj.isApproved ? REVIEW_STATUSES.APPROVED : REVIEW_STATUSES.PENDING),
    isApproved: Boolean(obj.isApproved),
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
  }
}

function serializeAdminReview(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  return {
    id: String(obj._id),
    product:
      obj.product && typeof obj.product === 'object' && obj.product._id
        ? {
            id: String(obj.product._id),
            name: obj.product.name,
            slug: obj.product.slug,
            sku: obj.product.sku,
          }
        : { id: String(obj.product) },
    reviewer:
      obj.user && typeof obj.user === 'object' && obj.user._id
        ? {
            id: String(obj.user._id),
            firstName: obj.user.firstName,
            lastName: obj.user.lastName || '',
            email: obj.user.email,
          }
        : { id: String(obj.user) },
    rating: obj.rating,
    title: obj.title || '',
    comment: obj.comment,
    images: Array.isArray(obj.images) ? obj.images : [],
    isVerifiedPurchase: Boolean(obj.isVerifiedPurchase),
    status: obj.status || (obj.isApproved ? REVIEW_STATUSES.APPROVED : REVIEW_STATUSES.PENDING),
    isApproved: Boolean(obj.isApproved),
    moderationNote: obj.moderationNote || '',
    moderatedAt: obj.moderatedAt || null,
    moderatedBy: obj.moderatedBy ? String(obj.moderatedBy) : null,
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
  }
}

function buildReviewPagination({ page, limit, total }) {
  const totalReviews = Math.max(0, Number(total) || 0)
  const totalPages = totalReviews === 0 ? 0 : Math.ceil(totalReviews / limit)
  return {
    currentPage: page,
    limit,
    totalReviews,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1 && totalPages > 0,
  }
}

function assertValidObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, `Invalid ${label}`)
  }
}

/**
 * Recalculates averageRating and reviewCount ONLY from approved reviews for
 * the single affected product (no full catalog scans).
 */
export async function recalculateProductRating(productId) {
  const oid =
    productId instanceof mongoose.Types.ObjectId
      ? productId
      : new mongoose.Types.ObjectId(productId)

  const stats = await Review.aggregate([
    {
      $match: {
        product: oid,
        status: REVIEW_STATUSES.APPROVED,
        isApproved: true,
      },
    },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ])

  const row = stats?.[0]
  const reviewCount = row ? Number(row.reviewCount || 0) : 0
  const averageRating =
    row && reviewCount > 0
      ? Math.round(Number(row.averageRating) * 10) / 10
      : 0

  await Product.findByIdAndUpdate(
    productId,
    { $set: { averageRating, reviewCount } },
    { new: true },
  )

  return { averageRating, reviewCount }
}

/**
 * Checks whether the authenticated user has a paid or delivered order
 * containing the given product.
 */
export async function hasVerifiedPurchase(userId, productId) {
  const match = await Order.findOne({
    user: userId,
    'items.product': productId,
    $or: [
      { paymentStatus: PAYMENT_STATUSES.PAID },
      { orderStatus: ORDER_STATUSES.DELIVERED },
    ],
  }).select('_id')
  return Boolean(match)
}

export async function getPublicProductReviews(productId, query) {
  assertValidObjectId(productId, 'product ID')

  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  const filter = {
    product: productId,
    status: REVIEW_STATUSES.APPROVED,
    isApproved: true,
  }

  let sort = { createdAt: -1 }
  if (query.sort === 'highest-rating') {
    sort = { rating: -1, createdAt: -1 }
  } else if (query.sort === 'lowest-rating') {
    sort = { rating: 1, createdAt: -1 }
  }

  const [docs, total] = await Promise.all([
    Review.find(filter)
      .populate({ path: 'user', select: 'firstName lastName' })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Review.countDocuments(filter),
  ])

  return {
    reviews: docs.map(serializePublicReview),
    pagination: buildReviewPagination({ page, limit, total }),
  }
}

export async function getProductReviewSummary(productId) {
  assertValidObjectId(productId, 'product ID')
  const oid = new mongoose.Types.ObjectId(productId)

  const rows = await Review.aggregate([
    {
      $match: {
        product: oid,
        status: REVIEW_STATUSES.APPROVED,
        isApproved: true,
      },
    },
    {
      $group: {
        _id: '$rating',
        count: { $sum: 1 },
      },
    },
  ])

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  let totalReviews = 0
  let weightedSum = 0

  for (const row of rows || []) {
    const star = Number(row._id)
    const count = Number(row.count || 0)
    if (star >= 1 && star <= 5) {
      distribution[star] = count
      totalReviews += count
      weightedSum += star * count
    }
  }

  const averageRating =
    totalReviews > 0 ? Math.round((weightedSum / totalReviews) * 10) / 10 : 0

  return {
    productId: String(productId),
    averageRating,
    totalReviews,
    distribution,
  }
}

export async function submitReview(
  userId,
  { productId, rating, title = '', comment, images = [] },
) {
  const product = await Product.findOne({ _id: productId, isActive: true }).select(
    '_id name',
  )
  if (!product) {
    throw new ApiError(
      HTTP_STATUS.NOT_FOUND,
      'Product not found or is currently unavailable',
    )
  }

  const existing = await Review.findOne({ user: userId, product: productId }).select(
    '_id',
  )
  if (existing) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      'You have already submitted a review for this product. Please edit your existing review instead.',
    )
  }

  const isVerifiedPurchase = await hasVerifiedPurchase(userId, productId)

  try {
    // New reviews ALWAYS start as pending admin approval
    const created = await Review.create({
      user: userId,
      product: productId,
      rating,
      title,
      comment,
      images,
      isVerifiedPurchase,
      status: REVIEW_STATUSES.PENDING,
      isApproved: false,
    })
    return serializeOwnReview(created)
  } catch (err) {
    if (err?.code === 11000) {
      throw new ApiError(
        HTTP_STATUS.CONFLICT,
        'You have already submitted a review for this product.',
      )
    }
    throw err
  }
}

export async function updateOwnReview(userId, reviewId, updates) {
  assertValidObjectId(reviewId, 'review ID')

  const review = await Review.findOne({ _id: reviewId, user: userId })
  if (!review) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Review not found')
  }

  const wasApproved =
    review.isApproved === true || review.status === REVIEW_STATUSES.APPROVED

  const setFields = {
    // Edited reviews MUST return to pending approval before public display
    status: REVIEW_STATUSES.PENDING,
    isApproved: false,
    moderatedAt: null,
    moderatedBy: null,
    moderationNote: '',
  }
  if (updates.rating !== undefined) setFields.rating = updates.rating
  if (updates.title !== undefined) setFields.title = updates.title
  if (updates.comment !== undefined) setFields.comment = updates.comment
  if (updates.images !== undefined) setFields.images = updates.images

  const updated = await Review.findOneAndUpdate(
    { _id: reviewId, user: userId },
    { $set: setFields },
    { new: true, runValidators: true },
  )

  if (wasApproved) {
    await recalculateProductRating(review.product)
  }

  return serializeOwnReview(updated)
}

export async function deleteOwnReview(userId, reviewId) {
  assertValidObjectId(reviewId, 'review ID')

  const deleted = await Review.findOneAndDelete({ _id: reviewId, user: userId })
  if (!deleted) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Review not found')
  }

  const wasApproved =
    deleted.isApproved === true || deleted.status === REVIEW_STATUSES.APPROVED
  if (wasApproved) {
    await recalculateProductRating(deleted.product)
  }

  return { deletedId: String(deleted._id) }
}

export async function listAdminReviews(query) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  const filter = {}
  if (query.status) filter.status = query.status
  if (query.productId) filter.product = query.productId

  const [docs, total] = await Promise.all([
    Review.find(filter)
      .populate({ path: 'user', select: 'firstName lastName email' })
      .populate({ path: 'product', select: 'name slug sku' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments(filter),
  ])

  return {
    reviews: docs.map(serializeAdminReview),
    pagination: buildReviewPagination({ page, limit, total }),
  }
}

export async function moderateReviewStatus(
  reviewId,
  { status, note = '' },
  adminUserId,
) {
  assertValidObjectId(reviewId, 'review ID')

  const review = await Review.findById(reviewId)
  if (!review) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Review not found')
  }

  const updated = await Review.findByIdAndUpdate(
    reviewId,
    {
      $set: {
        status,
        isApproved: status === REVIEW_STATUSES.APPROVED,
        moderationNote: note,
        moderatedAt: new Date(),
        moderatedBy: adminUserId,
      },
    },
    { new: true, runValidators: true },
  )
    .populate({ path: 'user', select: 'firstName lastName email' })
    .populate({ path: 'product', select: 'name slug sku' })

  const productRating = await recalculateProductRating(review.product)

  return {
    review: serializeAdminReview(updated),
    productRating,
  }
}
