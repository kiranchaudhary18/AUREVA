import { Router } from 'express'
import { USER_ROLES } from '../constants/enums.js'
import {
  getAdminContactDetail,
  getAdminContacts,
  patchAdminContactStatus,
  submitContact,
} from '../controllers/contactController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { contactRateLimiter } from '../middleware/rateLimiter.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { validate, validateQuery } from '../middleware/validationMiddleware.js'
import {
  listAdminContactsQuerySchema,
  submitContactSchema,
  updateContactStatusSchema,
} from '../validators/contactValidators.js'

const router = Router()

router.post(
  '/',
  contactRateLimiter,
  validate(submitContactSchema),
  submitContact,
)

export const adminContactRoutes = Router()
adminContactRoutes.use(requireAuth, requireRole(USER_ROLES.ADMIN))

adminContactRoutes.get(
  '/',
  validateQuery(listAdminContactsQuerySchema),
  getAdminContacts,
)
adminContactRoutes.get('/:id', getAdminContactDetail)
adminContactRoutes.patch(
  '/:id/status',
  validate(updateContactStatusSchema),
  patchAdminContactStatus,
)

export default router
