import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  createProduct as createProductService,
  deactivateProduct,
  getFeaturedProducts,
  getNewArrivals,
  getProductBySlug,
  getRelatedProducts,
  listProducts,
  updateProduct as updateProductService,
} from '../services/productService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getProducts = asyncHandler(async (req, res) => {
  const data = await listProducts(req.validatedQuery || req.query)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Products fetched successfully',
    data,
  })
})

export const getFeatured = asyncHandler(async (req, res) => {
  const limit = req.validatedQuery?.limit ?? 8
  const products = await getFeaturedProducts(limit)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Featured products fetched successfully',
    data: { products },
  })
})

export const getNewArrivalsList = asyncHandler(async (req, res) => {
  const limit = req.validatedQuery?.limit ?? 4
  const products = await getNewArrivals(limit)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'New arrivals fetched successfully',
    data: { products },
  })
})

export const getProductDetails = asyncHandler(async (req, res) => {
  const product = await getProductBySlug(req.params.slug)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Product fetched successfully',
    data: { product },
  })
})

export const getRelated = asyncHandler(async (req, res) => {
  const limit = req.validatedQuery?.limit ?? 4
  const products = await getRelatedProducts(req.params.slug, limit)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Related products fetched successfully',
    data: { products },
  })
})

export const createProduct = asyncHandler(async (req, res) => {
  const product = await createProductService(req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Product created successfully',
    data: { product },
  })
})

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await updateProductService(req.params.id, req.body)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Product updated successfully',
    data: { product },
  })
})

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await deactivateProduct(req.params.id)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Product deactivated successfully',
    data: { product },
  })
})
