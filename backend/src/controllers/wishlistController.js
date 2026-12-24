import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  addProductToWishlist,
  checkProductInWishlist,
  clearUserWishlist,
  getWishlistForUser,
  mergeGuestWishlistItems,
  moveWishlistItemToCart,
  removeProductFromWishlist,
} from '../services/wishlistService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getWishlistForUser(req.authUserId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Wishlist fetched successfully',
    data: { wishlist },
  })
})

export const addWishlistItem = asyncHandler(async (req, res) => {
  const wishlist = await addProductToWishlist(
    req.authUserId,
    req.body.productId,
  )

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Product added to wishlist',
    data: { wishlist },
  })
})

export const removeWishlistItem = asyncHandler(async (req, res) => {
  const wishlist = await removeProductFromWishlist(
    req.authUserId,
    req.params.productId,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Product removed from wishlist',
    data: { wishlist },
  })
})

export const clearWishlist = asyncHandler(async (req, res) => {
  const wishlist = await clearUserWishlist(req.authUserId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Wishlist cleared successfully',
    data: { wishlist },
  })
})

export const checkWishlist = asyncHandler(async (req, res) => {
  const status = await checkProductInWishlist(
    req.authUserId,
    req.params.productId,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Wishlist status retrieved',
    data: status,
  })
})

export const moveToCart = asyncHandler(async (req, res) => {
  const result = await moveWishlistItemToCart(
    req.authUserId,
    req.params.productId,
    req.body || {},
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Product moved to cart successfully',
    data: result,
  })
})

export const mergeGuestWishlist = asyncHandler(async (req, res) => {
  const result = await mergeGuestWishlistItems(req.authUserId, req.body.items)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message:
      result.mergedCount > 0
        ? 'Guest wishlist merged successfully'
        : 'Wishlist synchronized',
    data: result,
  })
})
