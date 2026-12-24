import { HTTP_STATUS } from '../../../constants/httpStatus.js'
import { ApiError } from '../../../utils/ApiError.js'

const SAFE_IMAGE_URL_REGEX = /^https:\/\/.+/i

export function validateOriginalRoomImage(visualization) {
  const url = String(visualization?.originalImageUrl || '').trim()
  if (!url) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Please upload a room photo before requesting a visualization.',
    )
  }

  if (!SAFE_IMAGE_URL_REGEX.test(url)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Room image URL must be a valid secure HTTPS URL.',
    )
  }

  const width = visualization?.imageWidth ?? null
  const height = visualization?.imageHeight ?? null
  const format = String(visualization?.imageFormat || '').toLowerCase()
  const size = visualization?.imageSize ?? null

  if (size !== null && size > 5 * 1024 * 1024) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Original room image exceeds the 5 MB limit.',
    )
  }

  return {
    url,
    publicId: visualization?.originalImagePublicId || '',
    width,
    height,
    format,
    size,
  }
}

export function validateReferenceImageUrl(url, productName = 'Product') {
  const trimmed = String(url || '').trim()
  if (!trimmed || !/^https?:\/\/.+/i.test(trimmed)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Active reference image is missing for "${productName}".`,
    )
  }
  return trimmed
}

export function validateGeneratedOutput(output) {
  if (!output || typeof output !== 'object') {
    throw new ApiError(502, 'AI provider returned an invalid response.')
  }
  if (output.available && !output.generatedImageUrl) {
    throw new ApiError(
      502,
      'AI provider reported availability without returning a generated image URL.',
    )
  }
  return output
}
