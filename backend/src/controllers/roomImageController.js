import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  removeOriginalRoomImageForUser,
  uploadOriginalRoomImageForUser,
} from '../services/roomImageService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const uploadRoomImage = asyncHandler(async (req, res) => {
  const result = await uploadOriginalRoomImageForUser(
    req.authUserId,
    req.params.id,
    req.file,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: result.replaced
      ? 'Room image replaced successfully'
      : 'Room image uploaded successfully',
    data: result,
  })
})

export const deleteRoomImage = asyncHandler(async (req, res) => {
  const result = await removeOriginalRoomImageForUser(
    req.authUserId,
    req.params.id,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Room image removed successfully',
    data: result,
  })
})
