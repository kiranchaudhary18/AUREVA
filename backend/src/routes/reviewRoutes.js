import { Router } from 'express'
import { USER_ROLES } from '../constants/enums.js'
import {
  createReview,
  editReview,
  getAdminReviews,
  getProductReviews,
  getReviewSummary,
  patchReviewModeration,
  removeReview,
} from '../controllers/reviewController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { reviewWriteRateLimiter } from '../middleware/rateLimiter.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { validate, validateQuery } from '../middleware/validationMiddleware.js'
import {
  createReviewSchema,
  listAdminReviewsQuerySchema,
  listProductReviewsQuerySchema,
  moderateReviewStatusSchema,
  updateReviewSchema,
} from '../validators/reviewValidators.js'

const router = Router()

// Public endpoints (approved reviews only)
router.get(
  '/product/:productId/summary',
  getReviewSummary,
)
router.get(
  '/product/:productId',
  validateQuery(listProductReviewsQuerySchema),
  getProductReviews,
)

// Authenticated customer endpoints
router.post(
  '/',
  requireAuth,
  reviewWriteRateLimiter,
  validate(createReviewSchema),
  createReview,
)
router.patch(
  '/:reviewId',
  requireAuth,
  reviewWriteRateLimiter,
  validate(updateReviewSchema),
  editReview,
)
router.delete('/:reviewId', requireAuth, removeReview)

// Admin moderation endpoints
export const adminReviewRoutes = Router()
adminReviewRoutes.use(requireAuth, requireRole(USER_ROLES.ADMIN))

adminReviewRoutes.get(
  '/',
  validateQuery(listAdminReviewsQuerySchema),
  getAdminReviews,
)
adminReviewRoutes.patch(
  '/:reviewId/status',
  validate(moderateReviewStatusSchema),
  patchReviewModeration,
)

export default router
