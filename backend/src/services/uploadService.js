import crypto from 'node:crypto'
import {
  ALLOWED_IMAGE_MIME_TYPES,
  getCloudinaryClient,
  isManagedAurevaPublicId,
  resolveAllowedFolder,
} from '../config/cloudinary.js'
import { env } from '../config/env.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { hasValidImageMagicBytes } from '../middleware/uploadMiddleware.js'
import Category from '../models/Category.js'
import Collection from '../models/Collection.js'
import Homepage from '../models/Homepage.js'
import Offer from '../models/Offer.js'
import Product from '../models/Product.js'
import Review from '../models/Review.js'
import RoomVisualization from '../models/RoomVisualization.js'
import User from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function generateSafeAssetId() {
  const ts = Date.now().toString(36)
  const rand = crypto.randomBytes(6).toString('hex')
  return `${ts}-${rand}`
}

/**
 * Inserts non-destructive Cloudinary delivery transformations into an upload URL
 * while preserving the original full-resolution image in Cloudinary.
 */
export function buildCloudinaryDeliveryUrl(secureUrl, transformation) {
  if (!secureUrl || typeof secureUrl !== 'string') return ''
  const marker = '/image/upload/'
  const idx = secureUrl.indexOf(marker)
  if (idx === -1) return secureUrl
  return `${secureUrl.slice(0, idx + marker.length)}${transformation}/${secureUrl.slice(idx + marker.length)}`
}

function formatUploadResult(result, { folderKey, alt = '', originalName = '' }) {
  const secureUrl = result.secure_url || result.url || ''
  return {
    url: secureUrl,
    secureUrl,
    publicId: result.public_id,
    folder: folderKey,
    format: result.format || '',
    width: result.width ?? null,
    height: result.height ?? null,
    bytes: result.bytes ?? null,
    alt,
    originalName,
    optimizedUrl: buildCloudinaryDeliveryUrl(secureUrl, 'f_auto,q_auto'),
    thumbnailUrl: buildCloudinaryDeliveryUrl(
      secureUrl,
      'c_fill,w_480,h_480,f_auto,q_auto',
    ),
    responsiveUrls: {
      mobile: buildCloudinaryDeliveryUrl(secureUrl, 'w_640,c_limit,f_auto,q_auto'),
      tablet: buildCloudinaryDeliveryUrl(secureUrl, 'w_1024,c_limit,f_auto,q_auto'),
      desktop: buildCloudinaryDeliveryUrl(secureUrl, 'w_1600,c_limit,f_auto,q_auto'),
    },
  }
}

function validateFileBuffer(file) {
  if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Image file is empty or missing.',
    )
  }

  if (file.size > env.cloudinary.maxUploadBytes || file.buffer.length > env.cloudinary.maxUploadBytes) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'File exceeds the maximum allowed size of 5 MB.',
    )
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Unsupported image format "${file.mimetype}". Allowed formats: JPEG, PNG, WebP.`,
    )
  }

  if (!hasValidImageMagicBytes(file.buffer, file.mimetype)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'File content does not match a valid JPEG, PNG, or WebP image signature.',
    )
  }
}

function uploadBufferStream(cloudinaryClient, buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinaryClient.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) {
          return reject(
            new ApiError(
              502,
              error.message || 'Cloudinary image upload failed.',
            ),
          )
        }
        if (!result || !result.public_id) {
          return reject(
            new ApiError(502, 'Invalid response received from Cloudinary.'),
          )
        }
        return resolve(result)
      },
    )
    stream.end(buffer)
  })
}

export async function uploadSingleImage(file, { folder, alt = '' }) {
  const resolvedFolder = resolveAllowedFolder(folder)
  validateFileBuffer(file)

  const client = getCloudinaryClient()
  const assetId = generateSafeAssetId()

  const result = await uploadBufferStream(client, file.buffer, {
    folder: resolvedFolder.path,
    public_id: assetId,
    resource_type: 'image',
    overwrite: false,
    timeout: 30000,
  })

  return formatUploadResult(result, {
    folderKey: resolvedFolder.key,
    alt,
    originalName: file.originalname || '',
  })
}

/**
 * Uploads multiple validated images to the mapped AUREVA Cloudinary folder.
 * Reports exact per-file successes and failures so partial failures are handled
 * transparently without hiding already uploaded assets.
 */
export async function uploadMultipleImages(files, { folder, alt = '' }) {
  const resolvedFolder = resolveAllowedFolder(folder)

  if (!Array.isArray(files) || files.length === 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Please provide at least one image file to upload.',
    )
  }

  if (files.length > env.cloudinary.maxBatchFiles) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `You can upload a maximum of ${env.cloudinary.maxBatchFiles} images at a time.`,
    )
  }

  const client = getCloudinaryClient()
  const uploaded = []
  const failed = []

  const settled = await Promise.allSettled(
    files.map(async (file) => {
      validateFileBuffer(file)
      const assetId = generateSafeAssetId()
      const result = await uploadBufferStream(client, file.buffer, {
        folder: resolvedFolder.path,
        public_id: assetId,
        resource_type: 'image',
        overwrite: false,
        timeout: 30000,
      })
      return formatUploadResult(result, {
        folderKey: resolvedFolder.key,
        alt,
        originalName: file.originalname || '',
      })
    }),
  )

  settled.forEach((outcome, index) => {
    const originalName = files[index]?.originalname || `file-${index + 1}`
    if (outcome.status === 'fulfilled') {
      uploaded.push(outcome.value)
    } else {
      failed.push({
        originalName,
        reason: outcome.reason?.message || 'Upload failed.',
      })
    }
  })

  if (uploaded.length === 0) {
    throw new ApiError(
      502,
      'All image uploads failed. Please review the errors and try again.',
      failed,
    )
  }

  return {
    uploaded,
    failed,
    partialFailure: failed.length > 0,
    summary: {
      total: files.length,
      succeeded: uploaded.length,
      failed: failed.length,
    },
  }
}

/**
 * Checks whether an AUREVA Cloudinary public ID is still referenced by any
 * active or stored Product, Category, Collection, Offer, Homepage, Review, or User.
 */
export async function findImageReferences(publicId) {
  const escaped = escapeRegex(publicId)
  const urlPattern = { $regex: `/${escaped}(\\.[a-zA-Z0-9]+)?(\\?|$)` }

  const checks = await Promise.all([
    Product.findOne({
      $or: [
        { 'imageAssets.publicId': publicId },
        { thumbnail: urlPattern },
        { images: urlPattern },
        { 'availableColors.image': urlPattern },
        { 'variants.image': urlPattern },
      ],
    }).select('_id'),
    Category.findOne({ image: urlPattern }).select('_id'),
    Collection.findOne({
      $or: [{ bannerImage: urlPattern }, { thumbnail: urlPattern }],
    }).select('_id'),
    Offer.findOne({
      $or: [{ bannerImage: urlPattern }, { thumbnail: urlPattern }],
    }).select('_id'),
    Homepage.findOne({
      $or: [
        { image: urlPattern },
        { mobileImage: urlPattern },
        { 'hotspots.thumbnail': urlPattern },
      ],
    }).select('_id'),
    Review.findOne({ images: urlPattern }).select('_id'),
    User.findOne({ profileImage: urlPattern }).select('_id'),
    RoomVisualization.findOne({
      $or: [
        { originalImagePublicId: publicId },
        { originalImageUrl: urlPattern },
        { 'generatedVersions.generatedImagePublicId': publicId },
        { 'generatedVersions.generatedImageUrl': urlPattern },
      ],
    }).select('_id'),
  ])

  const labels = [
    'product',
    'category',
    'collection',
    'offer',
    'homepage',
    'review',
    'user',
    'visualization',
  ]
  const usedBy = []
  checks.forEach((doc, idx) => {
    if (doc) usedBy.push(labels[idx])
  })
  return usedBy
}

function normalizePublicIdParam(rawParam) {
  const joined = Array.isArray(rawParam) ? rawParam.join('/') : String(rawParam || '')
  try {
    return decodeURIComponent(joined).trim()
  } catch {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid public ID encoding.')
  }
}

export async function deleteCloudinaryImage(rawPublicId) {
  const publicId = normalizePublicIdParam(rawPublicId)

  if (!isManagedAurevaPublicId(publicId)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Invalid or unauthorized Cloudinary public ID. Only managed aureva/* images can be deleted.',
    )
  }

  const usedBy = await findImageReferences(publicId)
  if (usedBy.length > 0) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      `Cannot delete image because it is still referenced by: ${usedBy.join(', ')}. Remove it from the associated content first.`,
    )
  }

  const client = getCloudinaryClient()
  let response
  try {
    response = await client.uploader.destroy(publicId, {
      resource_type: 'image',
      invalidate: true,
    })
  } catch (err) {
    throw new ApiError(
      502,
      err?.message || 'Failed to delete image from Cloudinary.',
    )
  }

  if (response?.result === 'not found') {
    throw new ApiError(
      HTTP_STATUS.NOT_FOUND,
      'Image not found in Cloudinary.',
    )
  }

  if (response?.result !== 'ok') {
    throw new ApiError(
      502,
      `Cloudinary returned unexpected deletion status: ${response?.result || 'unknown'}`,
    )
  }

  return {
    publicId,
    deleted: true,
  }
}
