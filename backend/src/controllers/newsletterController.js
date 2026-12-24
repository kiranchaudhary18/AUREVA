import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  getAdminNewsletterStats,
  listAdminSubscribers,
  subscribeToNewsletter,
  unsubscribeFromNewsletter,
} from '../services/newsletterService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const subscribe = asyncHandler(async (req, res) => {
  const { message } = await subscribeToNewsletter(req.body)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message,
  })
})

export const unsubscribe = asyncHandler(async (req, res) => {
  const { message } = await unsubscribeFromNewsletter(req.body)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message,
  })
})

export const getAdminSubscribers = asyncHandler(async (req, res) => {
  const result = await listAdminSubscribers(req.validatedQuery)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Newsletter subscribers fetched successfully',
    data: result,
  })
})

export const getNewsletterStats = asyncHandler(async (_req, res) => {
  const stats = await getAdminNewsletterStats()

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Newsletter statistics fetched successfully',
    data: { stats },
  })
})
