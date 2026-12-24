import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  createCategory as createCategoryService,
  deactivateCategory,
  getCategoryBySlug,
  getProductsByCategorySlug,
  listCategories,
  updateCategory as updateCategoryService,
} from '../services/categoryService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getCategories = asyncHandler(async (req, res) => {
  const data = await listCategories(req.validatedQuery || req.query)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Categories fetched successfully',
    data,
  })
})

export const getCategoryDetails = asyncHandler(async (req, res) => {
  const category = await getCategoryBySlug(req.params.slug)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Category fetched successfully',
    data: { category },
  })
})

export const getCategoryProducts = asyncHandler(async (req, res) => {
  const data = await getProductsByCategorySlug(
    req.params.slug,
    req.validatedQuery || req.query,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Category products fetched successfully',
    data,
  })
})

export const createCategory = asyncHandler(async (req, res) => {
  const category = await createCategoryService(req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Category created successfully',
    data: { category },
  })
})

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await updateCategoryService(req.params.id, req.body)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Category updated successfully',
    data: { category },
  })
})

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await deactivateCategory(req.params.id)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Category deactivated successfully',
    data: { category },
  })
})
