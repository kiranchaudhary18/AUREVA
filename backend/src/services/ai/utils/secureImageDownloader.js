import { ALLOWED_IMAGE_MIME_TYPES } from '../../../config/cloudinary.js'
import { env } from '../../../config/env.js'
import { HTTP_STATUS } from '../../../constants/httpStatus.js'
import { hasValidImageMagicBytes } from '../../../middleware/uploadMiddleware.js'
import { ApiError } from '../../../utils/ApiError.js'

const MAX_DOWNLOAD_BYTES = 5 * 1024 * 1024 // 5 MB
const DOWNLOAD_TIMEOUT_MS = 15000

/**
 * Verifies that an image URL is a trusted HTTPS asset belonging strictly to
 * this application's configured Cloudinary account (prevents SSRF).
 */
export function isTrustedCloudinaryUrl(rawUrl) {
  let parsed
  try {
    parsed = new URL(String(rawUrl || '').trim())
  } catch {
    return false
  }

  if (parsed.protocol !== 'https:') return false
  if (parsed.hostname.toLowerCase() !== 'res.cloudinary.com') return false

  const cloudName = String(env.cloudinary.cloudName || '').trim()
  if (!cloudName) return false

  const expectedPrefix = `/${cloudName}/image/upload/`
  if (!parsed.pathname.startsWith(expectedPrefix)) return false

  // Block path traversal segments
  if (parsed.pathname.includes('..') || parsed.pathname.includes('\\')) {
    return false
  }

  return true
}

/**
 * Securely fetches an image buffer strictly from trusted Cloudinary URLs
 * with timeout, max byte limit, MIME validation, and magic-byte verification.
 */
export async function downloadTrustedImageBuffer(
  rawUrl,
  { label = 'image', maxBytes = MAX_DOWNLOAD_BYTES, timeoutMs = DOWNLOAD_TIMEOUT_MS } = {},
) {
  if (!isTrustedCloudinaryUrl(rawUrl)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Untrusted or invalid ${label} URL. Only images stored in the configured Cloudinary account are allowed.`,
    )
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(rawUrl, {
      method: 'GET',
      redirect: 'error', // Block open-redirect SSRF pivots
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new ApiError(
        502,
        `Unable to retrieve stored ${label} (status ${response.status}).`,
      )
    }

    const contentLength = Number(response.headers.get('content-length') || 0)
    if (contentLength > maxBytes) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Stored ${label} exceeds the maximum allowed size of 5 MB.`,
      )
    }

    const rawMime = String(response.headers.get('content-type') || '')
      .split(';')[0]
      .trim()
      .toLowerCase()
    const mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime

    if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType)) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Unsupported ${label} format "${mimeType || 'unknown'}".`,
      )
    }

    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    if (buffer.length === 0 || buffer.length > maxBytes) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Downloaded ${label} is empty or exceeds size limit.`,
      )
    }

    if (!hasValidImageMagicBytes(buffer, mimeType)) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Downloaded ${label} failed image format signature verification.`,
      )
    }

    return {
      buffer,
      mimeType,
      bytes: buffer.length,
    }
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (err?.name === 'AbortError') {
      throw new ApiError(504, `Timed out while fetching ${label}.`)
    }
    throw new ApiError(502, `Unable to fetch ${label} from storage.`)
  } finally {
    clearTimeout(timer)
  }
}
