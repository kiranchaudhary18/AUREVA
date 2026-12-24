import { env } from '../../../config/env.js'
import { hasValidImageMagicBytes } from '../../../middleware/uploadMiddleware.js'
import { ApiError } from '../../../utils/ApiError.js'
import { createStandardProviderResponse } from '../aiProvider.interface.js'

const MAX_TOTAL_INPUT_IMAGES = 4 // Cloudflare FLUX.2 supports up to 4 inputs: input_image_0..3
const DEFAULT_MODEL = '@cf/black-forest-labs/flux-2-dev'

let customFetchOverride = null

export function setCloudflareFetchForTesting(fn) {
  customFetchOverride = fn
}

function getFetchFn() {
  return customFetchOverride || globalThis.fetch
}

function resolveOutputDimensions(width, height) {
  const w = Number(width)
  const h = Number(height)
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return { width: 1024, height: 1024 }
  }
  const ratio = w / h
  if (ratio > 1.2) return { width: 1024, height: 768 }
  if (ratio < 0.83) return { width: 768, height: 1024 }
  return { width: 1024, height: 1024 }
}

function detectImageMime(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null
  if (hasValidImageMagicBytes(buffer, 'image/png')) return 'image/png'
  if (hasValidImageMagicBytes(buffer, 'image/jpeg')) return 'image/jpeg'
  if (hasValidImageMagicBytes(buffer, 'image/webp')) return 'image/webp'
  return null
}

function mimeToExtension(mimeType) {
  if (mimeType === 'image/png') return 'png'
  if (mimeType === 'image/webp') return 'webp'
  return 'jpg'
}

/**
 * Cloudflare Workers AI FLUX.2 multi-reference image editing provider.
 * Uses `multipart/form-data` with:
 *   - `input_image_0`: original room image (prepared <= 512x512 via Cloudinary)
 *   - `input_image_1..3`: optional furniture reference images (up to 3)
 *   - `prompt`, `width`, `height` (and `steps` for non-klein models)
 *
 * Returns JSON `{ result: { image: "<base64>" } }` (or raw image bytes on fallback models).
 * Never logs or exposes `CLOUDFLARE_API_TOKEN`.
 */
export const cloudflareAIProvider = {
  name: 'cloudflare',
  get model() {
    return env.ai?.cloudflareImageModel || DEFAULT_MODEL
  },

  validateProviderConfiguration() {
    const errors = []
    if (!env.ai?.cloudflareAccountId) {
      errors.push('CLOUDFLARE_ACCOUNT_ID is not configured in backend environment.')
    }
    if (!env.ai?.cloudflareApiToken) {
      errors.push('CLOUDFLARE_API_TOKEN is not configured in backend environment.')
    }
    return {
      valid: errors.length === 0,
      errors,
    }
  },

  getProviderCapabilities() {
    return {
      supportsImageEdit: true,
      supportsReferenceImages: true,
      maxReferenceImages: MAX_TOTAL_INPUT_IMAGES - 1, // 1 room + up to 3 references
      supportsMasks: false,
      supportsMultipleOutputs: false,
      isMock: false,
    }
  },

  async generateRoomVisualization(request) {
    const configCheck = this.validateProviderConfiguration()
    if (!configCheck.valid) {
      throw new ApiError(
        500,
        `Cloudflare AI configuration incomplete: ${configCheck.errors.join(' ')}`,
      )
    }

    const originalBuffer = request?.originalImageBuffer
    const originalMime = request?.originalImageMimeType || 'image/jpeg'
    if (!Buffer.isBuffer(originalBuffer) || originalBuffer.length === 0) {
      throw new ApiError(400, 'Original room image buffer is missing.')
    }

    const referenceEntries = Array.isArray(request?.referenceImageBuffers)
      ? request.referenceImageBuffers
      : []

    const maxRefs = this.getProviderCapabilities().maxReferenceImages
    if (referenceEntries.length > maxRefs) {
      throw new ApiError(
        400,
        `Cloudflare FLUX.2 supports up to ${maxRefs} furniture reference images per generation (${referenceEntries.length} supplied).`,
      )
    }

    const model = this.model
    const isKlein = model.toLowerCase().includes('klein')
    const { width, height } = resolveOutputDimensions(
      request?.originalImage?.width,
      request?.originalImage?.height,
    )

    // Build multipart/form-data required by Cloudflare FLUX.2
    const form = new FormData()
    const promptPrefix =
      referenceEntries.length > 0
        ? 'Use image 0 as the base room photo to preserve accurately. Incorporate the furniture items shown in the subsequent reference images into the room. '
        : 'Edit image 0 (the provided room photo) while keeping its architecture, walls, windows, lighting, and perspective intact. '
    form.append('prompt', `${promptPrefix}${request.prompt}`.slice(0, 2000))
    form.append('width', String(width))
    form.append('height', String(height))

    // Klein models are distilled to fixed 4 steps — passing `steps` causes validation errors
    if (!isKlein) {
      const steps = Math.max(
        4,
        Math.min(50, Number(env.ai?.cloudflareFluxSteps || 25)),
      )
      form.append('steps', String(steps))
    }

    form.append(
      'input_image_0',
      new Blob([originalBuffer], { type: originalMime }),
      `room.${mimeToExtension(originalMime)}`,
    )

    referenceEntries.forEach((entry, idx) => {
      const refMime = entry.mimeType || 'image/jpeg'
      form.append(
        `input_image_${idx + 1}`,
        new Blob([entry.buffer], { type: refMime }),
        `ref-${idx + 1}.${mimeToExtension(refMime)}`,
      )
    })

    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
      env.ai.cloudflareAccountId,
    )}/ai/run/${model}`

    const timeoutMs = Number(env.ai?.requestTimeoutMs || 120000)
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    const startMs = Date.now()

    let response
    try {
      response = await getFetchFn()(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.ai.cloudflareApiToken}`,
        },
        body: form,
        signal: controller.signal,
      })
    } catch (err) {
      if (err?.name === 'AbortError') {
        throw new ApiError(504, 'Cloudflare AI visualization request timed out. Please try again.')
      }
      throw new ApiError(502, 'Unable to reach Cloudflare Workers AI service.')
    } finally {
      clearTimeout(timer)
    }

    const durationMs = Date.now() - startMs
    const contentType = String(response.headers?.get?.('content-type') || '').toLowerCase()

    if (!response.ok) {
      let detail = ''
      try {
        const errBody = await response.json()
        const firstErr = errBody?.errors?.[0]
        if (firstErr?.message) detail = String(firstErr.message).slice(0, 180)
      } catch {
        // Ignore non-JSON error body
      }
      if (response.status === 429) {
        throw new ApiError(429, 'Cloudflare AI rate limit reached. Please try again shortly.')
      }
      if (response.status === 401 || response.status === 403) {
        throw new ApiError(
          500,
          'Cloudflare AI credentials or Workers AI permissions are invalid.',
        )
      }
      throw new ApiError(
        502,
        detail
          ? `Cloudflare AI could not generate the image: ${detail}`
          : `Cloudflare AI returned status ${response.status}.`,
      )
    }

    let outputBuffer = null
    if (contentType.includes('application/json')) {
      const data = await response.json()
      if (data?.success === false) {
        const firstErr = data?.errors?.[0]?.message || 'Generation failed.'
        throw new ApiError(502, `Cloudflare AI error: ${String(firstErr).slice(0, 180)}`)
      }
      const b64 = data?.result?.image
      if (!b64 || typeof b64 !== 'string') {
        throw new ApiError(502, 'Cloudflare AI did not return image data.')
      }
      outputBuffer = Buffer.from(b64, 'base64')
    } else {
      const arrayBuf = await response.arrayBuffer()
      outputBuffer = Buffer.from(arrayBuf)
    }

    const detectedMime = detectImageMime(outputBuffer)
    if (!outputBuffer || outputBuffer.length === 0 || !detectedMime) {
      throw new ApiError(
        502,
        'Generated image from Cloudflare AI failed integrity validation.',
      )
    }

    const responsePayload = createStandardProviderResponse({
      provider: 'cloudflare',
      model,
      status: 'completed',
      available: true,
      isMock: false,
      developmentMode: false,
      generatedImageUrl: null, // Filled after Cloudinary upload succeeds
      providerRequestId: response.headers?.get?.('cf-ray') || null,
      processingMetadata: {
        durationMs,
        outputSize: `${width}x${height}`,
        outputFormat: mimeToExtension(detectedMime),
        referenceCount: referenceEntries.length,
      },
      message: 'Room visualization generated successfully.',
    })

    return {
      ...responsePayload,
      available: true,
      generatedImageBuffer: outputBuffer,
      generatedImageMimeType: detectedMime,
      usageMetadata: null,
    }
  },
}
