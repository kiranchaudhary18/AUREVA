import { Router } from 'express'
import {
  addWishlistItem,
  checkWishlist,
  clearWishlist,
  getWishlist,
  mergeGuestWishlist,
  moveToCart,
  removeWishlistItem,
} from '../controllers/wishlistController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validationMiddleware.js'
import {
  addWishlistItemSchema,
  mergeGuestWishlistSchema,
  moveWishlistToCartSchema,
} from '../validators/wishlistValidators.js'

const router = Router()

// Every wishlist endpoint requires authentication
router.use(requireAuth)

router.get('/', getWishlist)
router.get('/check/:productId', checkWishlist)
router.post('/items', validate(addWishlistItemSchema), addWishlistItem)
router.post('/merge-guest', validate(mergeGuestWishlistSchema), mergeGuestWishlist)
router.post(
  '/items/:productId/move-to-cart',
  validate(moveWishlistToCartSchema),
  moveToCart,
)
router.delete('/items/:productId', removeWishlistItem)
router.delete('/', clearWishlist)

export default router
