import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  deleteCloudinaryImage,
  uploadMultipleImages,
  uploadSingleImage,
} from '../services/uploadService.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const uploadImage = asyncHandler(async (req, res) => {
  const image = await uploadSingleImage(req.file, req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Image uploaded successfully',
    data: { image },
  })
})

export const uploadImages = asyncHandler(async (req, res) => {
  const result = await uploadMultipleImages(req.files, req.body)
  const statusCode = result.partialFailure ? 207 : HTTP_STATUS.CREATED

  res.status(statusCode).json({
    success: true,
    message: result.partialFailure
      ? `${result.summary.succeeded} of ${result.summary.total} images uploaded; ${result.summary.failed} failed.`
      : `${result.summary.succeeded} image(s) uploaded successfully`,
    data: result,
  })
})

export const deleteImage = asyncHandler(async (req, res) => {
  const result = await deleteCloudinaryImage(req.params.publicId)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Image deleted successfully',
    data: result,
  })
})
