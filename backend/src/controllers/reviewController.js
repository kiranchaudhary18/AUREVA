import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  deleteOwnReview,
  getProductReviewSummary,
  getPublicProductReviews,
  listAdminReviews,
  moderateReviewStatus,
  submitReview,
  updateOwnReview,
} from '../services/reviewService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getProductReviews = asyncHandler(async (req, res) => {
  const result = await getPublicProductReviews(
    req.params.productId,
    req.validatedQuery,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Reviews fetched successfully',
    data: result,
  })
})

export const getReviewSummary = asyncHandler(async (req, res) => {
  const summary = await getProductReviewSummary(req.params.productId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Review summary fetched successfully',
    data: { summary },
  })
})

export const createReview = asyncHandler(async (req, res) => {
  const review = await submitReview(req.authUserId, req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Thank you. Your review has been submitted for approval.',
    data: { review },
  })
})

export const editReview = asyncHandler(async (req, res) => {
  const review = await updateOwnReview(
    req.authUserId,
    req.params.reviewId,
    req.body,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Review updated and submitted for re-approval.',
    data: { review },
  })
})

export const removeReview = asyncHandler(async (req, res) => {
  const result = await deleteOwnReview(req.authUserId, req.params.reviewId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Review deleted successfully',
    data: result,
  })
})

export const getAdminReviews = asyncHandler(async (req, res) => {
  const result = await listAdminReviews(req.validatedQuery)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Reviews fetched successfully',
    data: result,
  })
})

export const patchReviewModeration = asyncHandler(async (req, res) => {
  const result = await moderateReviewStatus(
    req.params.reviewId,
    req.body,
    req.authUserId,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: `Review marked as ${result.review.status}`,
    data: result,
  })
})
