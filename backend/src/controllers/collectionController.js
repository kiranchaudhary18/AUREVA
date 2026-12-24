import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  createCollection as createCollectionService,
  deactivateCollection,
  getCollectionBySlug,
  getCollectionProducts,
  getFeaturedCollections,
  listCollections,
  updateCollection as updateCollectionService,
} from '../services/collectionService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getCollections = asyncHandler(async (req, res) => {
  const data = await listCollections(req.validatedQuery || req.query)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Collections fetched successfully',
    data,
  })
})

export const getFeatured = asyncHandler(async (req, res) => {
  const limit = req.validatedQuery?.limit ?? 6
  const collections = await getFeaturedCollections(limit)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Featured collections fetched successfully',
    data: { collections },
  })
})

export const getCollectionDetails = asyncHandler(async (req, res) => {
  const collection = await getCollectionBySlug(req.params.slug)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Collection fetched successfully',
    data: { collection },
  })
})

export const getCollectionProductsList = asyncHandler(async (req, res) => {
  const data = await getCollectionProducts(
    req.params.slug,
    req.validatedQuery || req.query,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Collection products fetched successfully',
    data,
  })
})

export const createCollection = asyncHandler(async (req, res) => {
  const collection = await createCollectionService(req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Collection created successfully',
    data: { collection },
  })
})

export const updateCollection = asyncHandler(async (req, res) => {
  const collection = await updateCollectionService(req.params.id, req.body)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Collection updated successfully',
    data: { collection },
  })
})

export const deleteCollection = asyncHandler(async (req, res) => {
  const collection = await deactivateCollection(req.params.id)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Collection deactivated successfully',
    data: { collection },
  })
})
