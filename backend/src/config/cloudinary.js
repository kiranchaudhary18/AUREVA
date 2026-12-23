import { v2 as cloudinary } from 'cloudinary'
import { env } from './env.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { ApiError } from '../utils/ApiError.js'

export const UPLOAD_FOLDER_MAP = Object.freeze({
  products: 'aureva/products',
  categories: 'aureva/categories',
  collections: 'aureva/collections',
  homepage: 'aureva/homepage',
  offers: 'aureva/offers',
  reviews: 'aureva/reviews',
  users: 'aureva/users',
  visualizations: 'aureva/visualizations',
  roomVisualizationsOriginal: 'aureva/room-visualizations/original',
  roomVisualizationsGenerated: 'aureva/room-visualizations/generated',
})

export const ALLOWED_UPLOAD_FOLDERS = Object.freeze(
  Object.keys(UPLOAD_FOLDER_MAP),
)

export const ALLOWED_IMAGE_MIME_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
])

const PUBLIC_ID_SEGMENT_REGEX = /^[a-zA-Z0-9_-]+$/

let customClientOverride = null
let configuredSignature = null

/**
 * Allows automated tests to inject a mock Cloudinary client cleanly.
 */
export function setCloudinaryClientForTesting(mockClient) {
  customClientOverride = mockClient
}

export function isCloudinaryConfigured() {
  if (customClientOverride) return true
  return Boolean(
    env.cloudinary.cloudName &&
      env.cloudinary.apiKey &&
      env.cloudinary.apiSecret,
  )
}

export function configureCloudinary() {
  if (!isCloudinaryConfigured()) {
    return false
  }
  if (customClientOverride) {
    return true
  }

  const nextSignature = `${env.cloudinary.cloudName}:${env.cloudinary.apiKey}`
  if (configuredSignature !== nextSignature) {
    cloudinary.config({
      cloud_name: env.cloudinary.cloudName,
      api_key: env.cloudinary.apiKey,
      api_secret: env.cloudinary.apiSecret,
      secure: true,
    })
    configuredSignature = nextSignature
  }
  return true
}

export function getCloudinaryClient() {
  if (customClientOverride) return customClientOverride

  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      'Cloudinary image upload service is not configured on this server.',
    )
  }

  configureCloudinary()
  return cloudinary
}

/**
 * Strictly maps a logical upload category key to a predefined AUREVA Cloudinary
 * folder path. Never trusts arbitrary client-supplied folder paths.
 */
export function resolveAllowedFolder(folderKey) {
  const normalized = String(folderKey || '').trim().toLowerCase()
  const mapped = UPLOAD_FOLDER_MAP[normalized]
  if (!mapped) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Invalid upload folder "${folderKey}". Allowed values: ${ALLOWED_UPLOAD_FOLDERS.join(', ')}`,
    )
  }
  return { key: normalized, path: mapped }
}

/**
 * Validates that a Cloudinary public ID belongs strictly inside one of the
 * predefined `aureva/<category>/<asset>` folders with no path traversal.
 */
export function isManagedAurevaPublicId(publicId) {
  if (typeof publicId !== 'string') return false
  const trimmed = publicId.trim()
  if (!trimmed || trimmed.includes('..') || trimmed.includes('\\')) return false

  const parts = trimmed.split('/')
  if (parts[0] !== 'aureva') return false

  // Standard 3-segment assets: aureva/<category>/<assetId>
  if (parts.length === 3) {
    const [, category, assetId] = parts
    if (!ALLOWED_UPLOAD_FOLDERS.includes(category)) return false
    if (!PUBLIC_ID_SEGMENT_REGEX.test(assetId)) return false
    return true
  }

  // Room visualization assets: aureva/room-visualizations/(original|generated)/<assetId>
  if (parts.length === 4 && parts[1] === 'room-visualizations') {
    const [, , bucket, assetId] = parts
    if (bucket !== 'original' && bucket !== 'generated') return false
    if (!PUBLIC_ID_SEGMENT_REGEX.test(assetId)) return false
    return true
  }

  return false
}

export function isRoomVisualizationPublicId(publicId) {
  if (typeof publicId !== 'string') return false
  const trimmed = publicId.trim()
  if (!isManagedAurevaPublicId(trimmed)) return false
  return (
    trimmed.startsWith('aureva/room-visualizations/original/') ||
    trimmed.startsWith('aureva/room-visualizations/generated/') ||
    trimmed.startsWith('aureva/visualizations/')
  )
}
