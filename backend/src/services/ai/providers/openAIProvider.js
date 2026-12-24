import OpenAI, { toFile } from 'openai'
import { env } from '../../../config/env.js'
import { hasValidImageMagicBytes } from '../../../middleware/uploadMiddleware.js'
import { ApiError } from '../../../utils/ApiError.js'
import { createStandardProviderResponse } from '../aiProvider.interface.js'

const MAX_TOTAL_INPUT_IMAGES = 16 // OpenAI GPT Image edits limit: 1 room + up to 15 references
const ALLOWED_QUALITIES = new Set(['low', 'medium', 'high', 'auto'])
const ALLOWED_FORMATS = new Set(['png', 'jpeg', 'webp'])
const ALLOWED_SIZES = new Set(['auto', '1024x1024', '1536x1024', '1024x1536'])

let customClientOverride = null

export function setOpenAIClientForTesting(mockClient) {
  customClientOverride = mockClient
}

function getClient() {
  if (customClientOverride) return customClientOverride
  return new OpenAI({
    apiKey: env.ai.openAIApiKey,
    timeout: env.ai.requestTimeoutMs || 120000,
    maxRetries: 0, // Controlled retries handled explicitly by caller to prevent duplicate charges
  })
}

function resolveOutputSize(configuredSize, width, height) {
  if (configuredSize && configuredSize !== 'auto' && ALLOWED_SIZES.has(configuredSize)) {
    return configuredSize
  }
  const w = Number(width)
  const h = Number(height)
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return '1024x1024'
  }
  const ratio = w / h
  if (ratio > 1.15) return '1536x1024'
  if (ratio < 0.85) return '1024x1536'
  return '1024x1024'
}

function mimeToExtension(mimeType) {
  if (mimeType === 'image/png') return 'png'
  if (mimeType === 'image/webp') return 'webp'
  return 'jpg'
}

function formatToMime(format) {
  if (format === 'jpeg') return 'image/jpeg'
  if (format === 'webp') return 'image/webp'
  return 'image/png'
}

/**
 * Official OpenAI GPT Image editing provider (`client.images.edit`).
 * - Never exposes API keys to the client or logs.
 * - Never silently discards selected furniture references.
 * - Validates returned image bytes before returning to pipeline.
 */
export const openAIProvider = {
  name: 'openai',
  get model() {
    return env.ai?.openAIImageModel || ''
  },

  validateProviderConfiguration() {
    const errors = []
    if (!customClientOverride && !env.ai?.openAIApiKey) {
      errors.push('OPENAI_API_KEY is not configured in backend environment.')
    }
    if (!env.ai?.openAIImageModel) {
      errors.push('OPENAI_IMAGE_MODEL is not configured in backend environment.')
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
      maxReferenceImages: Math.min(
        MAX_TOTAL_INPUT_IMAGES - 1,
        env.ai?.maxReferenceImages || 15,
      ),
      supportsMasks: true,
      supportsMultipleOutputs: true,
      isMock: false,
    }
  },

  async generateRoomVisualization(request) {
    const configCheck = this.validateProviderConfiguration()
    if (!configCheck.valid) {
      throw new ApiError(
        500,
        `OpenAI provider configuration incomplete: ${configCheck.errors.join(' ')}`,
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
        `Selected furniture references (${referenceEntries.length}) exceed the configured maximum of ${maxRefs} reference images per generation.`,
      )
    }

    const quality = ALLOWED_QUALITIES.has(env.ai?.openAIImageQuality)
      ? env.ai.openAIImageQuality
      : 'medium'
    const outputFormat = ALLOWED_FORMATS.has(env.ai?.openAIOutputFormat)
      ? env.ai.openAIOutputFormat
      : 'png'
    const size = resolveOutputSize(
      env.ai?.openAIImageSize,
      request?.originalImage?.width,
      request?.originalImage?.height,
    )

    const roomUploadFile = await toFile(
      originalBuffer,
      `room.${mimeToExtension(originalMime)}`,
      { type: originalMime },
    )

    const referenceUploadFiles = await Promise.all(
      referenceEntries.map((entry, idx) =>
        toFile(
          entry.buffer,
          `ref-${idx + 1}.${mimeToExtension(entry.mimeType || 'image/jpeg')}`,
          { type: entry.mimeType || 'image/jpeg' },
        ),
      ),
    )

    const params = {
      model: env.ai.openAIImageModel,
      image: [roomUploadFile, ...referenceUploadFiles],
      prompt: request.prompt,
      n: 1,
      size,
      quality,
      output_format: outputFormat,
    }

    // Optional alpha mask (applies to the first image: original room)
    if (Buffer.isBuffer(request?.maskBuffer) && request.maskBuffer.length > 0) {
      params.mask = await toFile(request.maskBuffer, 'mask.png', {
        type: 'image/png',
      })
    }

    const startMs = Date.now()
    const client = getClient()
    const response = await client.images.edit(params)
    const durationMs = Date.now() - startMs

    const base64 = response?.data?.[0]?.b64_json
    if (!base64 || typeof base64 !== 'string') {
      throw new ApiError(
        502,
        'OpenAI did not return valid image data for this visualization.',
      )
    }

    const outputBuffer = Buffer.from(base64, 'base64')
    const outputMime = formatToMime(outputFormat)
    if (
      outputBuffer.length === 0 ||
      !hasValidImageMagicBytes(outputBuffer, outputMime)
    ) {
      throw new ApiError(
        502,
        'Generated image output failed integrity validation.',
      )
    }

    const usage = response?.usage || null
    const responsePayload = createStandardProviderResponse({
      provider: 'openai',
      model: env.ai.openAIImageModel,
      status: 'completed',
      available: true,
      isMock: false,
      developmentMode: false,
      generatedImageUrl: null, // Populated by generation service AFTER Cloudinary upload succeeds
      providerRequestId: response?._request_id || response?.request_id || null,
      processingMetadata: {
        durationMs,
        outputSize: size,
        outputFormat,
        referenceCount: referenceEntries.length,
      },
      message: 'Room visualization generated successfully.',
    })

    return {
      ...responsePayload,
      available: true, // Explicit marker that generatedImageBuffer is real & validated
      generatedImageBuffer: outputBuffer,
      generatedImageMimeType: outputMime,
      usageMetadata: usage
        ? {
            inputTokens: usage.input_tokens ?? null,
            outputTokens: usage.output_tokens ?? null,
            totalTokens: usage.total_tokens ?? null,
          }
        : null,
    }
  },
}
