/**
 * Client-side validation and preview helpers for uploaded room photographs.
 * No files are sent to Cloudinary or any external service in this step.
 */

export const MAX_ROOM_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB

export const ACCEPTED_ROOM_IMAGE_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
])

export const ACCEPTED_ROOM_IMAGE_EXTENSIONS = '.jpg,.jpeg,.png,.webp'

export function formatFileSize(bytes) {
  const num = Number(bytes || 0)
  if (num < 1024) return `${num} B`
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`
  return `${(num / (1024 * 1024)).toFixed(2)} MB`
}

export function validateRoomImageFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select an image file to upload.' }
  }

  const mime = String(file.type || '').toLowerCase()
  const name = String(file.name || '').toLowerCase()
  const hasAllowedExtension =
    name.endsWith('.jpg') ||
    name.endsWith('.jpeg') ||
    name.endsWith('.png') ||
    name.endsWith('.webp')

  if (!ACCEPTED_ROOM_IMAGE_TYPES.includes(mime) && !hasAllowedExtension) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload a JPG, PNG, or WebP image.',
    }
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected file appears to be empty. Please choose another photo.',
    }
  }

  if (file.size > MAX_ROOM_IMAGE_BYTES) {
    return {
      valid: false,
      error: `This file is ${formatFileSize(file.size)}. Please upload an image smaller than 5 MB.`,
    }
  }

  return { valid: true, error: '' }
}

/**
 * Reads natural pixel dimensions of an image object URL safely.
 */
export function readImageDimensions(objectUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      resolve({
        width: img.naturalWidth || 0,
        height: img.naturalHeight || 0,
      })
    }
    img.onerror = () => {
      reject(new Error('Unable to read this image. Please try a different photo.'))
    }
    img.src = objectUrl
  })
}

export function revokeObjectUrlSafely(url) {
  if (typeof url === 'string' && url.startsWith('blob:')) {
    try {
      URL.revokeObjectURL(url)
    } catch {
      // Ignore cleanup errors
    }
  }
}

/**
 * Injects responsive Cloudinary resizing and auto-optimization flags for
 * listing cards/thumbnails so My Designs & Version History never fetch full
 * 5 MB originals or full-resolution AI renders unnecessarily.
 */
export function toCloudinaryThumbnailUrl(url, width = 640) {
  if (typeof url !== 'string' || !url.includes('res.cloudinary.com/')) {
    return url || ''
  }
  const marker = '/image/upload/'
  const idx = url.indexOf(marker)
  if (idx === -1) return url
  const rest = url.slice(idx + marker.length)
  // Do not double-inject transforms if already present
  if (/^(w_|c_|f_|q_|fl_|dpr_|ar_)/.test(rest)) return url
  const safeWidth = Math.max(120, Math.min(1600, Math.round(Number(width) || 640)))
  return `${url.slice(0, idx + marker.length)}w_${safeWidth},c_limit,q_auto,f_auto/${rest}`
}
