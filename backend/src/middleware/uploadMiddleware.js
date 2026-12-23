import multer from 'multer'
import { ALLOWED_IMAGE_MIME_TYPES } from '../config/cloudinary.js'
import { env } from '../config/env.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { ApiError } from '../utils/ApiError.js'

/**
 * Verifies actual image file signature (magic bytes) so spoofed file extensions
 * or forged MIME headers cannot bypass upload validation.
 */
export function hasValidImageMagicBytes(buffer, mimeType) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false

  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }

  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    )
  }

  if (mimeType === 'image/webp') {
    const riff = buffer.subarray(0, 4).toString('ascii')
    const webp = buffer.subarray(8, 12).toString('ascii')
    return riff === 'RIFF' && webp === 'WEBP'
  }

  return false
}

const storage = multer.memoryStorage()

const imageFileFilter = (_req, file, cb) => {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
    return cb(
      new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Unsupported image format "${file.mimetype}". Allowed formats: JPEG, PNG, WebP.`,
      ),
      false,
    )
  }
  return cb(null, true)
}

const uploader = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: env.cloudinary.maxUploadBytes,
    files: env.cloudinary.maxBatchFiles,
  },
})

function wrapMulter(middleware) {
  return (req, res, next) => {
    middleware(req, res, (err) => {
      if (!err) return next()
      if (err instanceof ApiError) return next(err)
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(
            new ApiError(
              HTTP_STATUS.BAD_REQUEST,
              'File exceeds the maximum allowed size of 5 MB.',
            ),
          )
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return next(
            new ApiError(
              HTTP_STATUS.BAD_REQUEST,
              `You can upload a maximum of ${env.cloudinary.maxBatchFiles} images at a time.`,
            ),
          )
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return next(
            new ApiError(
              HTTP_STATUS.BAD_REQUEST,
              `Unexpected upload field "${err.field}".`,
            ),
          )
        }
        return next(new ApiError(HTTP_STATUS.BAD_REQUEST, err.message))
      }
      return next(err)
    })
  }
}

export const uploadSingleImageMiddleware = wrapMulter(uploader.single('image'))
export const uploadMultipleImagesMiddleware = wrapMulter(
  uploader.array('images', env.cloudinary.maxBatchFiles),
)
