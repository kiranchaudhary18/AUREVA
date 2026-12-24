import crypto from 'node:crypto'
import mongoose from 'mongoose'
import {
  ALLOWED_IMAGE_MIME_TYPES,
  getCloudinaryClient,
  isRoomVisualizationPublicId,
  UPLOAD_FOLDER_MAP,
} from '../config/cloudinary.js'
import { env } from '../config/env.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { hasValidImageMagicBytes } from '../middleware/uploadMiddleware.js'
import RoomVisualization from '../models/RoomVisualization.js'
import { ApiError } from '../utils/ApiError.js'

function logRoomUploadEvent(level, event, details = {}) {
  if (env.isTest) return
  const payload = JSON.stringify({
    scope: 'room_image_upload',
    event,
    timestamp: new Date().toISOString(),
    ...details,
  })
  if (level === 'error') console.error(payload)
  else console.log(payload)
}

const ROOM_ORIGINAL_FOLDER = UPLOAD_FOLDER_MAP.roomVisualizationsOriginal
const ROOM_GENERATED_FOLDER = UPLOAD_FOLDER_MAP.roomVisualizationsGenerated

function assertValidVisualizationId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid visualization ID')
  }
}

function generateSafeAssetId(prefix = 'room') {
  const ts = Date.now().toString(36)
  const rand = crypto.randomBytes(6).toString('hex')
  return `${prefix}-${ts}-${rand}`
}

function validateRoomImageFile(file) {
  if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Room image file is missing or empty.',
    )
  }

  if (
    file.size > env.cloudinary.maxUploadBytes ||
    file.buffer.length > env.cloudinary.maxUploadBytes
  ) {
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
      'File content does not match a valid JPEG, PNG, or WebP image.',
    )
  }
}

function uploadBufferToCloudinary(cloudinaryClient, buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinaryClient.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) {
          return reject(
            new ApiError(502, 'Unable to upload image to storage right now.'),
          )
        }
        if (!result || !result.public_id || !(result.secure_url || result.url)) {
          return reject(
            new ApiError(502, 'Unexpected response received from image storage.'),
          )
        }
        return resolve(result)
      },
    )
    stream.end(buffer)
  })
}

async function destroyAssetQuietly(publicId) {
  if (!isRoomVisualizationPublicId(publicId)) return { deleted: false, reason: 'invalid_id' }
  try {
    const client = getCloudinaryClient()
    const res = await client.uploader.destroy(publicId, {
      resource_type: 'image',
      invalidate: true,
    })
    return { deleted: res?.result === 'ok', result: res?.result }
  } catch (err) {
    if (!env.isTest) {
      console.error('[CLOUDINARY:ROOM_CLEANUP_ERROR]', err?.message || err)
    }
    return { deleted: false, reason: 'destroy_failed' }
  }
}

/**
 * Safely deletes a room visualization image ONLY if it belongs strictly to
 * `aureva/room-visualizations/(original|generated)/*` (or legacy `aureva/visualizations/*`)
 * AND is not shared by any other RoomVisualization document.
 */
export async function deleteOwnedRoomVisualizationAsset(
  publicId,
  excludeVisualizationId = null,
) {
  if (!isRoomVisualizationPublicId(publicId)) {
    return { deleted: false, reason: 'not_visualization_asset' }
  }

  const filter = {
    $or: [
      { originalImagePublicId: publicId },
      { 'generatedVersions.generatedImagePublicId': publicId },
    ],
  }
  if (excludeVisualizationId) {
    filter._id = { $ne: excludeVisualizationId }
  }

  const shared = await RoomVisualization.findOne(filter).select('_id')
  if (shared) {
    return { deleted: false, reason: 'asset_shared' }
  }

  return destroyAssetQuietly(publicId)
}

function didAspectRatioChange(oldW, oldH, newW, newH) {
  if (!oldW || !oldH || !newW || !newH) return false
  const oldRatio = oldW / oldH
  const newRatio = newW / newH
  return Math.abs(oldRatio - newRatio) / oldRatio > 0.05
}

/**
 * Uploads or replaces the original room image for an authenticated user's
 * visualization with atomic rollback on DB failure and post-commit cleanup
 * of the previous image so no orphaned assets remain.
 */
export async function uploadOriginalRoomImageForUser(
  userId,
  visualizationId,
  file,
) {
  assertValidVisualizationId(visualizationId)
  validateRoomImageFile(file)

  const doc = await RoomVisualization.findOne({
    _id: visualizationId,
    user: userId,
  })
  if (!doc) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Visualization design not found')
  }

  if (doc.status === 'queued' || doc.status === 'processing') {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      'Cannot replace the room image while a visualization is processing.',
    )
  }

  const previousPublicId = doc.originalImagePublicId || ''
  const previousWidth = doc.imageWidth
  const previousHeight = doc.imageHeight
  const hadPlacements =
    Array.isArray(doc.placementAreas) && doc.placementAreas.length > 0

  const client = getCloudinaryClient()
  const assetId = generateSafeAssetId('orig')

  const uploaded = await uploadBufferToCloudinary(client, file.buffer, {
    folder: ROOM_ORIGINAL_FOLDER,
    public_id: assetId,
    resource_type: 'image',
    overwrite: false,
    timeout: 30000,
  })

  const secureUrl = uploaded.secure_url || uploaded.url
  const newWidth = uploaded.width ?? null
  const newHeight = uploaded.height ?? null
  const aspectRatioChanged =
    hadPlacements &&
    didAspectRatioChange(previousWidth, previousHeight, newWidth, newHeight)

  // Save new reference to MongoDB; roll back Cloudinary upload if DB save fails
  doc.originalImageUrl = secureUrl
  doc.originalImagePublicId = uploaded.public_id
  doc.imageWidth = newWidth
  doc.imageHeight = newHeight
  doc.imageFormat = String(uploaded.format || '').toLowerCase()
  doc.imageSize = uploaded.bytes ?? file.size ?? null
  if (
    !['queued', 'processing', 'completed'].includes(doc.status) &&
    Array.isArray(doc.selectedFurniture) &&
    doc.selectedFurniture.length > 0
  ) {
    doc.status = 'ready'
  }

  try {
    await doc.save()
  } catch (dbErr) {
    await destroyAssetQuietly(uploaded.public_id)
    logRoomUploadEvent('error', 'upload_rolled_back', {
      visualizationId: String(doc._id),
      reason: dbErr?.name || 'db_error',
    })
    throw dbErr
  }

  logRoomUploadEvent('info', 'upload_succeeded', {
    visualizationId: String(doc._id),
    replaced: Boolean(previousPublicId),
    format: doc.imageFormat,
    bytes: doc.imageSize,
  })

  // Delete previous original image ONLY after the new image & DB update succeed
  if (previousPublicId && previousPublicId !== uploaded.public_id) {
    await deleteOwnedRoomVisualizationAsset(previousPublicId, doc._id)
  }

  return {
    visualizationId: String(doc._id),
    originalImage: {
      url: doc.originalImageUrl,
      publicId: doc.originalImagePublicId,
      width: doc.imageWidth,
      height: doc.imageHeight,
      format: doc.imageFormat,
      size: doc.imageSize,
    },
    status: doc.status,
    replaced: Boolean(previousPublicId),
    aspectRatioChanged,
    placementWarning: aspectRatioChanged
      ? 'The new room image has a different aspect ratio. Please review or reset your marked placement areas.'
      : null,
  }
}

/**
 * Removes ONLY the original room image belonging to the authenticated user's
 * visualization. Never deletes generated versions or product images.
 */
export async function removeOriginalRoomImageForUser(userId, visualizationId) {
  assertValidVisualizationId(visualizationId)

  const doc = await RoomVisualization.findOne({
    _id: visualizationId,
    user: userId,
  })
  if (!doc) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Visualization design not found')
  }

  if (doc.status === 'queued' || doc.status === 'processing') {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      'Cannot remove the room image while a visualization is processing.',
    )
  }

  const previousPublicId = doc.originalImagePublicId || ''

  doc.originalImageUrl = ''
  doc.originalImagePublicId = ''
  doc.imageWidth = null
  doc.imageHeight = null
  doc.imageFormat = ''
  doc.imageSize = null
  if (doc.status === 'ready') {
    doc.status = 'draft'
  }

  await doc.save()

  let storageDeleted = false
  if (previousPublicId) {
    const cleanup = await deleteOwnedRoomVisualizationAsset(
      previousPublicId,
      doc._id,
    )
    storageDeleted = Boolean(cleanup.deleted)
  }

  return {
    visualizationId: String(doc._id),
    removed: true,
    storageDeleted,
    status: doc.status,
  }
}

/**
 * Internal helper prepared for future AI-generated images (OpenAI step).
 * NOT exposed as a public upload endpoint.
 */
export async function uploadGeneratedRoomImageBuffer(
  buffer,
  { mimeType = 'image/png', versionId = 'v1' } = {},
) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Generated image buffer is empty.',
    )
  }
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Unsupported generated image format "${mimeType}".`,
    )
  }
  if (!hasValidImageMagicBytes(buffer, mimeType)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Generated image buffer failed format signature validation.',
    )
  }

  const client = getCloudinaryClient()
  const safeVersion = String(versionId).replace(/[^a-zA-Z0-9_-]/g, '') || 'v1'
  const assetId = generateSafeAssetId(`gen-${safeVersion}`)

  const uploaded = await uploadBufferToCloudinary(client, buffer, {
    folder: ROOM_GENERATED_FOLDER,
    public_id: assetId,
    resource_type: 'image',
    overwrite: false,
    timeout: 30000,
  })

  return {
    generatedImageUrl: uploaded.secure_url || uploaded.url,
    generatedImagePublicId: uploaded.public_id,
    width: uploaded.width ?? null,
    height: uploaded.height ?? null,
    format: String(uploaded.format || '').toLowerCase(),
    bytes: uploaded.bytes ?? buffer.length,
  }
}
