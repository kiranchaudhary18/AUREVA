import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  createOffer as createOfferService,
  deactivateOffer,
  getFeaturedOffers,
  getOfferBySlug,
  getOfferProducts,
  listActiveOffers,
  updateOffer as updateOfferService,
} from '../services/offerService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getOffers = asyncHandler(async (req, res) => {
  const data = await listActiveOffers(req.validatedQuery || req.query)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Active offers fetched successfully',
    data,
  })
})

export const getFeatured = asyncHandler(async (req, res) => {
  const limit = req.validatedQuery?.limit ?? 6
  const offers = await getFeaturedOffers(limit)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Featured offers fetched successfully',
    data: { offers },
  })
})

export const getOfferDetails = asyncHandler(async (req, res) => {
  const offer = await getOfferBySlug(req.params.slug)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Offer fetched successfully',
    data: { offer },
  })
})

export const getOfferProductsList = asyncHandler(async (req, res) => {
  const data = await getOfferProducts(
    req.params.slug,
    req.validatedQuery || req.query,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Eligible offer products fetched successfully',
    data,
  })
})

export const createOffer = asyncHandler(async (req, res) => {
  const offer = await createOfferService(req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Offer created successfully',
    data: { offer },
  })
})

export const updateOffer = asyncHandler(async (req, res) => {
  const offer = await updateOfferService(req.params.id, req.body)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Offer updated successfully',
    data: { offer },
  })
})

export const deleteOffer = asyncHandler(async (req, res) => {
  const offer = await deactivateOffer(req.params.id)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Offer deactivated successfully',
    data: { offer },
  })
})
