import mongoose from 'mongoose'
import { env } from '../config/env.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import RoomVisualization from '../models/RoomVisualization.js'
import { ApiError } from '../utils/ApiError.js'
import { resolveAIProvider } from './ai/aiProviderFactory.js'
import { buildPlacementMasks } from './ai/builders/placementMaskBuilder.js'
import { buildFurnitureReferences } from './ai/builders/referenceImageBuilder.js'
import { buildVisualizationPrompt } from './ai/builders/visualizationPromptBuilder.js'
import { normalizeAIError } from './ai/utils/aiErrorHandler.js'
import {
  validateGeneratedOutput,
  validateOriginalRoomImage,
} from './ai/utils/imageValidation.js'
import { downloadTrustedImageBuffer } from './ai/utils/secureImageDownloader.js'
import {
  deleteOwnedRoomVisualizationAsset,
  uploadGeneratedRoomImageBuffer,
} from './roomImageService.js'

const MAX_INSTRUCTION_LENGTH = 1000

/**
 * Applies Cloudinary on-the-fly resize transform (`w_512,h_512,c_limit,q_auto,f_jpg`)
 * for Cloudflare FLUX.2 input constraints without requiring native image binaries.
 */
function toFluxInputUrl(rawUrl) {
  const marker = '/image/upload/'
  const idx = String(rawUrl || '').indexOf(marker)
  if (idx === -1) return rawUrl
  const rest = rawUrl.slice(idx + marker.length)
  if (/^(w_|h_|c_|f_|q_)/.test(rest)) return rawUrl
  return `${rawUrl.slice(0, idx + marker.length)}w_512,h_512,c_limit,q_auto,f_jpg/${rest}`
}

function logAIEvent(level, event, details = {}) {
  if (env.isTest) return
  const payload = JSON.stringify({
    scope: 'ai_room_visualizer',
    event,
    timestamp: new Date().toISOString(),
    ...details,
  })
  if (level === 'error') console.error(payload)
  else if (level === 'warn') console.warn(payload)
  else console.log(payload)
}

async function enforceDailyGenerationLimit(userId) {
  const maxPerDay = env.ai?.maxGenerationsPerUserPerDay || 10
  if (maxPerDay <= 0) return
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000)

  let recentCount = 0
  if (typeof RoomVisualization.aggregate === 'function') {
    const aggResult = await RoomVisualization.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(String(userId)) } },
      { $unwind: '$generatedVersions' },
      { $match: { 'generatedVersions.createdAt': { $gte: since } } },
      { $count: 'total' },
    ])
    recentCount = Number(aggResult?.[0]?.total || 0)
  } else {
    recentCount = await RoomVisualization.countDocuments({
      user: userId,
      'generatedVersions.createdAt': { $gte: since },
    })
  }

  if (recentCount >= maxPerDay) {
    logAIEvent('warn', 'generation_daily_cap_reached', {
      userId: String(userId),
      recentCount,
      maxPerDay,
    })
    throw new ApiError(
      HTTP_STATUS.TOO_MANY_REQUESTS,
      `Daily visualization generation limit (${maxPerDay}) reached. Please try again tomorrow.`,
    )
  }
}

function getStaleLockCutoff() {
  const timeoutMs = Number(env.ai?.requestTimeoutMs || 120000)
  const staleMs = Math.max(5 * 60 * 1000, timeoutMs + 60 * 1000)
  return new Date(Date.now() - staleMs)
}

/**
 * Public, stateless guest preview pipeline (no login, no MongoDB/Cloudinary writes).
 * Strictly validated via Multer + magic-byte checks and tight IP rate limiting.
 */
export async function executeGuestVisualizationPreview({
  file,
  roomType = 'living-room',
  interiorStyle = '',
  colorPreference = '',
  placementInstructions = '',
  placementAreas = [],
  selectedFurniture = [],
}) {
  if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Please upload a room photo before generating a preview.',
    )
  }

  if (file.buffer.length > env.cloudinary.maxUploadBytes) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Room image exceeds the maximum allowed size of 5 MB.',
    )
  }

  const mimeType =
    file.mimetype === 'image/jpg' ? 'image/jpeg' : String(file.mimetype || '').toLowerCase()
  const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp'])
  if (!allowedMimes.has(mimeType)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Unsupported image format. Please upload a JPG, PNG, or WebP image.',
    )
  }

  // Import lazily to keep existing test mock graphs clean
  const { hasValidImageMagicBytes } = await import('../middleware/uploadMiddleware.js')
  if (!hasValidImageMagicBytes(file.buffer, mimeType)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Uploaded file content does not match a valid JPEG, PNG, or WebP image.',
    )
  }

  const safeInstructions = String(placementInstructions || '').trim()
  if (safeInstructions.length > MAX_INSTRUCTION_LENGTH) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Placement instructions cannot exceed ${MAX_INSTRUCTION_LENGTH} characters.`,
    )
  }

  const furnitureReferences = await buildFurnitureReferences(
    Array.isArray(selectedFurniture) ? selectedFurniture : [],
  )

  const placementResult = buildPlacementMasks({
    placementAreas: Array.isArray(placementAreas) ? placementAreas : [],
    furnitureReferences,
    imageWidth: null,
    imageHeight: null,
  })

  const builtPrompt = buildVisualizationPrompt({
    roomType,
    interiorStyle: String(interiorStyle || '').trim().slice(0, 80),
    colorPreference: String(colorPreference || '').trim().slice(0, 80),
    placementInstructions: safeInstructions,
    furnitureReferences,
    placementAreas: placementResult.areas,
  })

  const provider = resolveAIProvider()

  if (provider.name === 'mock') {
    const rawMockOutcome = await provider.generateRoomVisualization({
      visualizationId: 'guest-preview',
      originalImage: { url: '', width: null, height: null, format: mimeType },
      roomType,
      interiorStyle,
      colorPreference,
      placementInstructions: safeInstructions,
      furnitureReferences,
      placementAreas: placementResult.areas,
      maskSpecs: placementResult.maskSpecs,
      prompt: builtPrompt.prompt,
      promptMetadata: builtPrompt.metadata,
    })
    const outcome = validateGeneratedOutput(rawMockOutcome)
    return {
      available: false,
      isMock: true,
      developmentMode: true,
      provider: outcome.provider,
      model: outcome.model,
      status: outcome.status || 'provider_unavailable',
      message: outcome.message,
      generatedImageUrl: null,
    }
  }

  const refsWithImages = furnitureReferences.filter((ref) =>
    Boolean(ref.referenceImageUrl),
  )
  const maxProviderRefs =
    provider.getProviderCapabilities?.().maxReferenceImages ?? 15
  if (refsWithImages.length > maxProviderRefs) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Selected furniture references (${refsWithImages.length}) exceed the ${provider.name} limit of ${maxProviderRefs} reference images per generation.`,
    )
  }

  const useFluxResize = provider.name === 'cloudflare'
  const downloadedRefs = []
  for (const ref of refsWithImages) {
    const refDownloadUrl = useFluxResize
      ? toFluxInputUrl(ref.referenceImageUrl)
      : ref.referenceImageUrl
    const refBuf = await downloadTrustedImageBuffer(refDownloadUrl, {
      label: `reference image for "${ref.name}"`,
    })
    downloadedRefs.push({
      productId: ref.productId,
      buffer: refBuf.buffer,
      mimeType: refBuf.mimeType,
    })
  }

  try {
    const outcome = await provider.generateRoomVisualization({
      visualizationId: 'guest-preview',
      originalImage: { url: '', width: null, height: null, format: mimeType },
      originalImageBuffer: file.buffer,
      originalImageMimeType: mimeType,
      referenceImageBuffers: downloadedRefs,
      furnitureReferences,
      placementAreas: placementResult.areas,
      maskSpecs: placementResult.maskSpecs,
      prompt: builtPrompt.prompt,
      promptMetadata: builtPrompt.metadata,
    })

    if (!outcome?.generatedImageBuffer) {
      throw new ApiError(
        502,
        'AI provider did not return a generated image buffer.',
      )
    }

    const outMime = outcome.generatedImageMimeType || 'image/jpeg'
    const dataUrl = `data:${outMime};base64,${outcome.generatedImageBuffer.toString('base64')}`

    logAIEvent('info', 'guest_preview_completed', {
      provider: outcome.provider,
      model: outcome.model || '',
      durationMs: outcome.processingMetadata?.durationMs ?? null,
      referenceCount: downloadedRefs.length,
    })

    return {
      available: true,
      isMock: false,
      developmentMode: false,
      provider: outcome.provider,
      model: outcome.model,
      status: 'completed',
      generatedImageUrl: dataUrl,
      mimeType: outMime,
      processingMetadata: outcome.processingMetadata || {},
      message: 'Preview generated successfully.',
    }
  } catch (err) {
    const safeErr = normalizeAIError(err, { provider: provider.name })
    logAIEvent(safeErr.statusCode === 429 ? 'warn' : 'error', 'guest_preview_failed', {
      provider: provider.name,
      statusCode: safeErr.statusCode || 500,
    })
    throw safeErr
  }
}

/**
 * Centralized AI Room Visualization Generation Pipeline.
 *
 * Guarantees:
 * - Strict authentication, ownership, and SSRF-safe trusted Cloudinary downloads.
 * - Duplicate concurrent request prevention (atomic ready -> processing lock).
 * - Preserves original room image, selections, placements & previous versions on failure.
 * - Uploads validated real output to Cloudinary (`aureva/room-visualizations/generated`)
 *   and rolls back the asset if MongoDB persistence fails.
 * - Never creates fake completed versions in mock mode.
 */
export async function executeVisualizationGeneration({
  userId,
  visualizationId,
  serializeVisualization,
}) {
  if (!mongoose.Types.ObjectId.isValid(visualizationId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid visualization ID')
  }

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
      'A visualization is already being processed for this design.',
    )
  }

  if (
    typeof doc.placementInstructions === 'string' &&
    doc.placementInstructions.length > MAX_INSTRUCTION_LENGTH
  ) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Placement instructions cannot exceed ${MAX_INSTRUCTION_LENGTH} characters.`,
    )
  }

  // 1. Validate original room image metadata
  const originalImage = validateOriginalRoomImage(doc)

  // 2. Prepare authoritative MongoDB product reference metadata
  const furnitureReferences = await buildFurnitureReferences(
    doc.selectedFurniture || [],
  )

  // 3. Validate placement area coordinates & build mask specifications
  const placementResult = buildPlacementMasks({
    placementAreas: doc.placementAreas || [],
    furnitureReferences,
    imageWidth: originalImage.width,
    imageHeight: originalImage.height,
  })

  // 4. Build dynamic structured editing prompt (no PII / no prices)
  const builtPrompt = buildVisualizationPrompt({
    roomType: doc.roomType,
    interiorStyle: doc.interiorStyle,
    colorPreference: doc.colorPreference,
    placementInstructions: doc.placementInstructions || '',
    furnitureReferences,
    placementAreas: placementResult.areas,
  })

  // 5. Resolve & validate configured AI provider
  const provider = resolveAIProvider()

  // Mock / development mode returns honest unavailable response WITHOUT modifying state
  if (provider.name === 'mock') {
    const rawMockOutcome = await provider.generateRoomVisualization({
      visualizationId: String(doc._id),
      originalImage,
      roomType: doc.roomType,
      interiorStyle: doc.interiorStyle || '',
      colorPreference: doc.colorPreference || '',
      placementInstructions: doc.placementInstructions || '',
      furnitureReferences,
      placementAreas: placementResult.areas,
      maskSpecs: placementResult.maskSpecs,
      prompt: builtPrompt.prompt,
      promptMetadata: builtPrompt.metadata,
    })
    const outcome = validateGeneratedOutput(rawMockOutcome)
    return {
      available: false,
      isMock: true,
      developmentMode: true,
      provider: outcome.provider,
      model: outcome.model,
      status: outcome.status || 'provider_unavailable',
      designStatus: doc.status,
      providerRequestId: null,
      processingMetadata: outcome.processingMetadata || {},
      message: outcome.message,
      visualization: serializeVisualization(doc),
    }
  }

  // Enforce provider reference image cap before locking or downloading
  const refsWithImages = furnitureReferences.filter((ref) =>
    Boolean(ref.referenceImageUrl),
  )
  const maxProviderRefs =
    provider.getProviderCapabilities?.().maxReferenceImages ?? 15
  if (refsWithImages.length > maxProviderRefs) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Selected furniture references (${refsWithImages.length}) exceed the ${provider.name} limit of ${maxProviderRefs} reference images per generation.`,
    )
  }

  // Daily cost-protection limit (real providers only)
  await enforceDailyGenerationLimit(userId)

  // 6. Atomically lock status -> processing (prevents duplicate concurrent paid calls,
  //    while allowing recovery if a previous worker crashed past the stale lock window).
  let lockedDoc = doc
  if (typeof RoomVisualization.findOneAndUpdate === 'function') {
    const staleCutoff = getStaleLockCutoff()
    lockedDoc = await RoomVisualization.findOneAndUpdate(
      {
        _id: doc._id,
        user: userId,
        $or: [
          { status: { $nin: ['queued', 'processing'] } },
          {
            status: { $in: ['queued', 'processing'] },
            activeGenerationStartedAt: { $lte: staleCutoff },
          },
        ],
      },
      {
        $set: {
          status: 'processing',
          activeGenerationStartedAt: new Date(),
        },
      },
      { new: true },
    )
    if (!lockedDoc) {
      throw new ApiError(
        HTTP_STATUS.CONFLICT,
        'A visualization is already being processed for this design.',
      )
    }
  } else {
    lockedDoc.status = 'processing'
    lockedDoc.activeGenerationStartedAt = new Date()
    await lockedDoc.save()
  }

  let uploadedAsset = null
  let pushedVersionId = null
  try {
    // 7. Securely download original room image & active product references from trusted Cloudinary
    const useFluxResize = provider.name === 'cloudflare'
    const roomDownloadUrl = useFluxResize
      ? toFluxInputUrl(originalImage.url)
      : originalImage.url

    const downloadedRoom = await downloadTrustedImageBuffer(roomDownloadUrl, {
      label: 'room image',
    })

    const downloadedRefs = []
    for (const ref of refsWithImages) {
      const refDownloadUrl = useFluxResize
        ? toFluxInputUrl(ref.referenceImageUrl)
        : ref.referenceImageUrl
      const refBuf = await downloadTrustedImageBuffer(refDownloadUrl, {
        label: `reference image for "${ref.name}"`,
      })
      downloadedRefs.push({
        productId: ref.productId,
        buffer: refBuf.buffer,
        mimeType: refBuf.mimeType,
      })
    }

    // 8. Call real AI provider (OpenAI GPT Image edit)
    const outcome = await provider.generateRoomVisualization({
      visualizationId: String(lockedDoc._id),
      originalImage,
      originalImageBuffer: downloadedRoom.buffer,
      originalImageMimeType: downloadedRoom.mimeType,
      referenceImageBuffers: downloadedRefs,
      furnitureReferences,
      placementAreas: placementResult.areas,
      maskSpecs: placementResult.maskSpecs,
      prompt: builtPrompt.prompt,
      promptMetadata: builtPrompt.metadata,
    })

    if (!outcome?.generatedImageBuffer) {
      throw new ApiError(
        502,
        'AI provider did not return a generated image buffer.',
      )
    }

    // 9. Upload validated generated image buffer to Cloudinary (separate folder from original!)
    const versionId = `ver-${Date.now().toString(36)}`
    uploadedAsset = await uploadGeneratedRoomImageBuffer(
      outcome.generatedImageBuffer,
      {
        mimeType: outcome.generatedImageMimeType || 'image/png',
        versionId,
      },
    )

    // 10. Persist new completed version in MongoDB (NEVER overwrites original room image)
    pushedVersionId = versionId
    lockedDoc.generatedVersions.push({
      versionId,
      generatedImageUrl: uploadedAsset.generatedImageUrl,
      generatedImagePublicId: uploadedAsset.generatedImagePublicId,
      provider: outcome.provider,
      model: outcome.model || '',
      providerRequestId: outcome.providerRequestId || '',
      status: 'completed',
      promptMetadata: {
        prompt: builtPrompt.prompt.slice(0, 2000),
        interiorStyle: lockedDoc.interiorStyle || '',
        colorPreference: lockedDoc.colorPreference || '',
      },
      processingMetadata: outcome.processingMetadata || {},
      usageMetadata: outcome.usageMetadata || {},
      selectedProducts: furnitureReferences.map((f) => ({
        product: f.productId,
        selectedVariantId: f.selectedVariantId || null,
        selectedColor: f.selectedColor || '',
        selectedMaterial: f.selectedMaterial || '',
        assignedPlacementAreaId: f.assignedPlacementAreaId || null,
        quantity: f.quantity || 1,
      })),
      isFavourite: false,
      createdAt: new Date(),
    })
    lockedDoc.status = 'completed'
    lockedDoc.activeGenerationStartedAt = null
    lockedDoc.lastError = { code: '', message: '', occurredAt: null }
    await lockedDoc.save()

    logAIEvent('info', 'generation_completed', {
      visualizationId: String(lockedDoc._id),
      provider: outcome.provider,
      model: outcome.model || '',
      versionId,
      durationMs: outcome.processingMetadata?.durationMs ?? null,
      referenceCount: outcome.processingMetadata?.referenceCount ?? 0,
      totalTokens: outcome.usageMetadata?.totalTokens ?? null,
    })

    return {
      available: true,
      isMock: false,
      developmentMode: false,
      provider: outcome.provider,
      model: outcome.model,
      status: 'completed',
      designStatus: 'completed',
      providerRequestId: outcome.providerRequestId || null,
      processingMetadata: outcome.processingMetadata || {},
      usageMetadata: outcome.usageMetadata || null,
      message: 'Visualization generated successfully.',
      visualization: serializeVisualization(lockedDoc),
    }
  } catch (err) {
    // Roll back unpersisted version entry so error-status save never commits a dangling asset URL
    if (pushedVersionId && Array.isArray(lockedDoc.generatedVersions)) {
      lockedDoc.generatedVersions = lockedDoc.generatedVersions.filter(
        (v) => v.versionId !== pushedVersionId,
      )
    }

    // Clean up orphaned Cloudinary generated image if DB persistence failed
    if (uploadedAsset?.generatedImagePublicId) {
      await deleteOwnedRoomVisualizationAsset(
        uploadedAsset.generatedImagePublicId,
        lockedDoc._id,
      )
    }

    const safeErr = normalizeAIError(err, { provider: provider.name })
    logAIEvent(safeErr.statusCode === 429 ? 'warn' : 'error', 'generation_failed', {
      visualizationId: String(lockedDoc._id),
      provider: provider.name,
      statusCode: safeErr.statusCode || 500,
      rolledBackAsset: Boolean(uploadedAsset?.generatedImagePublicId),
      preservedPreviousVersions:
        Array.isArray(lockedDoc.generatedVersions) &&
        lockedDoc.generatedVersions.length > 0,
    })
    lockedDoc.status =
      Array.isArray(lockedDoc.generatedVersions) &&
      lockedDoc.generatedVersions.length > 0
        ? 'completed' // Preserve completed state if earlier successful versions exist
        : 'failed'
    lockedDoc.activeGenerationStartedAt = null
    lockedDoc.lastError = {
      code: String(safeErr.statusCode || 500),
      message: String(safeErr.message || 'Generation failed.').slice(0, 300),
      occurredAt: new Date(),
    }
    try {
      await lockedDoc.save()
    } catch {
      // Do not hide original safe provider error if error-status write also blips
    }

    throw safeErr
  }
}
