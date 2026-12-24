import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  getAccountActivity,
  getAccountOverview,
  getAccountProfile,
  getAccountSettings,
  updateAccountProfile,
  updateAccountSettings,
} from '../services/accountService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getOverview = asyncHandler(async (req, res) => {
  const overview = await getAccountOverview(req.authUserId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Account overview fetched successfully',
    data: overview,
  })
})

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await getAccountProfile(req.authUserId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Profile fetched successfully',
    data: { profile },
  })
})

export const patchProfile = asyncHandler(async (req, res) => {
  const profile = await updateAccountProfile(req.authUserId, req.body)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Profile updated successfully',
    data: { profile },
  })
})

export const getSettings = asyncHandler(async (req, res) => {
  const settings = await getAccountSettings(req.authUserId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Account settings fetched successfully',
    data: { settings },
  })
})

export const patchSettings = asyncHandler(async (req, res) => {
  const settings = await updateAccountSettings(req.authUserId, req.body)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Account settings updated successfully',
    data: { settings },
  })
})

export const getActivity = asyncHandler(async (req, res) => {
  const result = await getAccountActivity(req.authUserId, req.validatedQuery)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Account activity fetched successfully',
    data: result,
  })
})
