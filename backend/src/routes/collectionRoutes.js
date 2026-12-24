import { Router } from 'express'
import { USER_ROLES } from '../constants/enums.js'
import {
  createCollection,
  deleteCollection,
  getCollectionDetails,
  getCollectionProductsList,
  getCollections,
  getFeatured,
  updateCollection,
} from '../controllers/collectionController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { validate, validateQuery } from '../middleware/validationMiddleware.js'
import {
  collectionProductsQuerySchema,
  collectionQuerySchema,
  createCollectionSchema,
  updateCollectionSchema,
} from '../validators/collectionValidators.js'
import { listLimitQuerySchema } from '../validators/productValidators.js'

const router = Router()

// Static public routes MUST precede dynamic /:slug routes
router.get('/', validateQuery(collectionQuerySchema), getCollections)
router.get('/featured', validateQuery(listLimitQuerySchema), getFeatured)
router.get(
  '/:slug/products',
  validateQuery(collectionProductsQuerySchema),
  getCollectionProductsList,
)
router.get('/:slug', getCollectionDetails)

// Admin-only write routes
router.post(
  '/',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  validate(createCollectionSchema),
  createCollection,
)
router.patch(
  '/:id',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  validate(updateCollectionSchema),
  updateCollection,
)
router.delete(
  '/:id',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  deleteCollection,
)

export default router
