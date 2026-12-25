import { Router } from 'express'
import {
  addItem,
  bulkAddItems,
  clearCart,
  getCart,
  mergeGuestCart,
  removeItem,
  updateItem,
} from '../controllers/cartController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validationMiddleware.js'
import {
  addCartItemSchema,
  bulkAddCartSchema,
  mergeGuestCartSchema,
  updateCartItemSchema,
} from '../validators/cartValidators.js'

const router = Router()

// Every cart endpoint requires authentication
router.use(requireAuth)

router.get('/', getCart)
router.post('/items', validate(addCartItemSchema), addItem)
router.post('/bulk-add', validate(bulkAddCartSchema), bulkAddItems)
router.post('/merge-guest', validate(mergeGuestCartSchema), mergeGuestCart)
router.patch('/items/:itemId', validate(updateCartItemSchema), updateItem)
router.delete('/items/:itemId', removeItem)
router.delete('/', clearCart)

export default router
