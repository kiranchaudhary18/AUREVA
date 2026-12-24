import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  addItemToCart,
  clearUserCart,
  getCartForUser,
  mergeGuestCartItems,
  removeCartItem,
  updateCartItem,
} from '../services/cartService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getCartForUser(req.authUserId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Cart fetched successfully',
    data: { cart },
  })
})

export const addItem = asyncHandler(async (req, res) => {
  const cart = await addItemToCart(req.authUserId, req.body)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Item added to cart',
    data: { cart },
  })
})

export const updateItem = asyncHandler(async (req, res) => {
  const cart = await updateCartItem(
    req.authUserId,
    req.params.itemId,
    req.body,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Cart item updated',
    data: { cart },
  })
})

export const removeItem = asyncHandler(async (req, res) => {
  const cart = await removeCartItem(req.authUserId, req.params.itemId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Item removed from cart',
    data: { cart },
  })
})

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await clearUserCart(req.authUserId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Cart cleared successfully',
    data: { cart },
  })
})

export const mergeGuestCart = asyncHandler(async (req, res) => {
  const result = await mergeGuestCartItems(req.authUserId, req.body.items)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message:
      result.mergedCount > 0
        ? 'Guest cart merged successfully'
        : 'Cart synchronized',
    data: result,
  })
})
