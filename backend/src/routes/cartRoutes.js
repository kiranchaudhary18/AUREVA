import { Router } from 'express'
import {
  addItem,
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
  mergeGuestCartSchema,
  updateCartItemSchema,
} from '../validators/cartValidators.js'

const router = Router()

// Every cart endpoint requires authentication
router.use(requireAuth)

router.get('/', getCart)
router.post('/items', validate(addCartItemSchema), addItem)
router.post('/merge-guest', validate(mergeGuestCartSchema), mergeGuestCart)
router.patch('/items/:itemId', validate(updateCartItemSchema), updateItem)
router.delete('/items/:itemId', removeItem)
router.delete('/', clearCart)

export default router
