import { Router } from 'express'
import { USER_ROLES } from '../constants/enums.js'
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategoryDetails,
  getCategoryProducts,
  updateCategory,
} from '../controllers/categoryController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { validate, validateQuery } from '../middleware/validationMiddleware.js'
import {
  categoryQuerySchema,
  createCategorySchema,
  updateCategorySchema,
} from '../validators/categoryValidators.js'
import { productQuerySchema } from '../validators/productValidators.js'

const router = Router()

// Public category routes
router.get('/', validateQuery(categoryQuerySchema), getCategories)
router.get(
  '/:slug/products',
  validateQuery(productQuerySchema),
  getCategoryProducts,
)
router.get('/:slug', getCategoryDetails)

// Admin-only write routes
router.post(
  '/',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  validate(createCategorySchema),
  createCategory,
)
router.patch(
  '/:id',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  validate(updateCategorySchema),
  updateCategory,
)
router.delete(
  '/:id',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  deleteCategory,
)

export default router
