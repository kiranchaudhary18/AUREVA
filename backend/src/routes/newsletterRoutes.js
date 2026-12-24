import { Router } from 'express'
import { USER_ROLES } from '../constants/enums.js'
import {
  getAdminSubscribers,
  getNewsletterStats,
  subscribe,
  unsubscribe,
} from '../controllers/newsletterController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { newsletterRateLimiter } from '../middleware/rateLimiter.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { validate, validateQuery } from '../middleware/validationMiddleware.js'
import {
  listAdminNewsletterQuerySchema,
  newsletterEmailSchema,
} from '../validators/newsletterValidators.js'

const router = Router()

router.post(
  '/subscribe',
  newsletterRateLimiter,
  validate(newsletterEmailSchema),
  subscribe,
)
router.post(
  '/unsubscribe',
  newsletterRateLimiter,
  validate(newsletterEmailSchema),
  unsubscribe,
)

export const adminNewsletterRoutes = Router()
adminNewsletterRoutes.use(requireAuth, requireRole(USER_ROLES.ADMIN))

adminNewsletterRoutes.get(
  '/',
  validateQuery(listAdminNewsletterQuerySchema),
  getAdminSubscribers,
)
adminNewsletterRoutes.get('/stats', getNewsletterStats)

export default router
