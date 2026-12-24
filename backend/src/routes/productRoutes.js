import { Router } from 'express'
import { USER_ROLES } from '../constants/enums.js'
import {
  createProduct,
  deleteProduct,
  getFeatured,
  getNewArrivalsList,
  getProductDetails,
  getProducts,
  getRelated,
  updateProduct,
} from '../controllers/productController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { validate, validateQuery } from '../middleware/validationMiddleware.js'
import {
  createProductSchema,
  listLimitQuerySchema,
  productQuerySchema,
  updateProductSchema,
} from '../validators/productValidators.js'

const router = Router()

// Static public routes MUST precede dynamic /:slug routes
router.get('/', validateQuery(productQuerySchema), getProducts)
router.get('/featured', validateQuery(listLimitQuerySchema), getFeatured)
router.get('/new-arrivals', validateQuery(listLimitQuerySchema), getNewArrivalsList)

// Dynamic public routes
router.get('/:slug/related', validateQuery(listLimitQuerySchema), getRelated)
router.get('/:slug', getProductDetails)

// Admin-only write routes
router.post(
  '/',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  validate(createProductSchema),
  createProduct,
)
router.patch(
  '/:id',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  validate(updateProductSchema),
  updateProduct,
)
router.delete(
  '/:id',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  deleteProduct,
)

export default router
