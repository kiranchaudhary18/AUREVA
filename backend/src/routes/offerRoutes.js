import { Router } from 'express'
import { USER_ROLES } from '../constants/enums.js'
import {
  createOffer,
  deleteOffer,
  getFeatured,
  getOfferDetails,
  getOfferProductsList,
  getOffers,
  updateOffer,
} from '../controllers/offerController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { validate, validateQuery } from '../middleware/validationMiddleware.js'
import {
  createOfferSchema,
  offerProductsQuerySchema,
  offerQuerySchema,
  updateOfferSchema,
} from '../validators/offerValidators.js'
import { listLimitQuerySchema } from '../validators/productValidators.js'

const router = Router()

// Static public routes MUST precede dynamic /:slug routes
router.get('/', validateQuery(offerQuerySchema), getOffers)
router.get('/featured', validateQuery(listLimitQuerySchema), getFeatured)
router.get(
  '/:slug/products',
  validateQuery(offerProductsQuerySchema),
  getOfferProductsList,
)
router.get('/:slug', getOfferDetails)

// Admin-only write routes
router.post(
  '/',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  validate(createOfferSchema),
  createOffer,
)
router.patch(
  '/:id',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  validate(updateOfferSchema),
  updateOffer,
)
router.delete(
  '/:id',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  deleteOffer,
)

export default router
