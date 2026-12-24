import mongoose from 'mongoose'
import { isRoomVisualizationPublicId } from '../config/cloudinary.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Product from '../models/Product.js'
import RoomVisualization from '../models/RoomVisualization.js'
import { ApiError } from '../utils/ApiError.js'
import { parsePagination } from '../utils/pagination.js'
import { isTrustedCloudinaryUrl } from './ai/utils/secureImageDownloader.js'
import { deleteOwnedRoomVisualizationAsset } from './roomImageService.js'
import { executeVisualizationGeneration } from './visualizationGenerationService.js'

const POPULATED_PRODUCT_SELECT =
  'name slug sku price compareAtPrice stock thumbnail images material availableColors variants isActive'

function assertValidObjectId(id, label = 'visualization ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, `Invalid ${label}`)
  }
}

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildVisualizationPagination({ page, limit, total }) {
  const totalDesigns = Math.max(0, Number(total) || 0)
  const totalPages = totalDesigns === 0 ? 0 : Math.ceil(totalDesigns / limit)
  return {
    currentPage: page,
    limit,
    totalDesigns,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1 && totalPages > 0,
  }
}

function serializeProductRef(ref) {
  const populated =
    ref.product && typeof ref.product === 'object' && ref.product._id
      ? ref.product
      : null

  return {
    productId: populated ? String(populated._id) : String(ref.product),
    productSlug: populated?.slug || ref.productSlugSnapshot || '',
    selectedVariantId: ref.selectedVariantId || null,
    selectedColor: ref.selectedColor || '',
    selectedMaterial: ref.selectedMaterial || '',
    assignedPlacementAreaId: ref.assignedPlacementAreaId || null,
    quantity: Number(ref.quantity || 1),
    // Gracefully handle products deleted or deactivated after the design was saved
    product: populated
      ? {
          id: String(populated._id),
          name: populated.name,
          slug: populated.slug,
          thumbnail: populated.thumbnail || populated.images?.[0] || '',
          price: Number(populated.price || 0),
          material: populated.material || '',
          inStock: Number(populated.stock || 0) > 0,
          isActive: populated.isActive !== false,
        }
      : {
          id: String(ref.product),
          name: 'Product no longer available',
          slug: ref.productSlugSnapshot || '',
          thumbnail: '',
          price: null,
          material: ref.selectedMaterial || '',
          inStock: false,
          isActive: false,
        },
  }
}

function serializeVisualization(doc, { compact = false } = {}) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  return {
    id: String(obj._id),
    title: obj.title,
    roomType: obj.roomType,
    interiorStyle: obj.interiorStyle || '',
    colorPreference: obj.colorPreference || '',
    placementInstructions: compact ? '' : obj.placementInstructions || '',
    originalImage: {
      url: obj.originalImageUrl || '',
      publicId: obj.originalImagePublicId || '',
      width: obj.imageWidth ?? null,
      height: obj.imageHeight ?? null,
      format: obj.imageFormat || '',
      size: obj.imageSize ?? null,
    },
    placementAreas: Array.isArray(obj.placementAreas) ? obj.placementAreas : [],
    selectedFurniture: Array.isArray(obj.selectedFurniture)
      ? obj.selectedFurniture.map(serializeProductRef)
      : [],
    generatedVersions: Array.isArray(obj.generatedVersions)
      ? obj.generatedVersions.map((ver) => ({
          versionId: ver.versionId,
          generatedImageUrl: ver.generatedImageUrl,
          provider: ver.provider,
          model: ver.model || '',
          status: ver.status,
          promptMetadata: compact
            ? {
                interiorStyle: ver.promptMetadata?.interiorStyle || '',
                colorPreference: ver.promptMetadata?.colorPreference || '',
              }
            : ver.promptMetadata || {},
          selectedProducts: Array.isArray(ver.selectedProducts)
            ? ver.selectedProducts.map((p) => ({
                productId: String(p.product),
                selectedVariantId: p.selectedVariantId || null,
                selectedColor: p.selectedColor || '',
                selectedMaterial: p.selectedMaterial || '',
                assignedPlacementAreaId: p.assignedPlacementAreaId || null,
                quantity: Number(p.quantity || 1),
              }))
            : [],
          isFavourite: Boolean(ver.isFavourite),
          createdAt: ver.createdAt || null,
        }))
      : [],
    versionCount: Array.isArray(obj.generatedVersions) ? obj.generatedVersions.length : 0,
    status: obj.status || 'draft',
    lastError: obj.lastError?.message
      ? {
          code: obj.lastError.code || '',
          message: obj.lastError.message,
          occurredAt: obj.lastError.occurredAt || null,
        }
      : null,
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
  }
}

async function findOwnedVisualization(userId, id, { populateProducts = false } = {}) {
  assertValidObjectId(id)
  let query = RoomVisualization.findOne({ _id: id, user: userId })
  if (populateProducts) {
    query = query.populate({
      path: 'selectedFurniture.product',
      select: POPULATED_PRODUCT_SELECT,
    })
  }
  const doc = await query
  if (!doc) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Visualization design not found')
  }
  return doc
}

function buildSortOption(sortKey) {
  switch (sortKey) {
    case 'oldest':
      return { createdAt: 1 }
    case 'updated':
      return { updatedAt: -1 }
    case 'title':
      return { title: 1, createdAt: -1 }
    case 'newest':
    default:
      return { createdAt: -1 }
  }
}

function computeReadinessStatus(doc) {
  if (['queued', 'processing', 'completed'].includes(doc.status)) {
    return doc.status
  }
  if (doc.originalImageUrl && Array.isArray(doc.selectedFurniture) && doc.selectedFurniture.length > 0) {
    return 'ready'
  }
  return 'draft'
}

function selectionDedupKey({ productId, selectedVariantId, selectedColor, selectedMaterial }) {
  return [
    String(productId),
    String(selectedVariantId || ''),
    String(selectedColor || '').trim().toLowerCase(),
    String(selectedMaterial || '').trim().toLowerCase(),
  ].join('::')
}

export async function createVisualizationForUser(userId, payload) {
  const doc = await RoomVisualization.create({
    user: userId,
    title: payload.title,
    roomType: payload.roomType,
    interiorStyle: payload.interiorStyle || '',
    colorPreference: payload.colorPreference || '',
    placementInstructions: payload.placementInstructions || '',
    status: 'draft',
  })

  return serializeVisualization(doc)
}

export async function listVisualizationsForUser(userId, query) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  const filter = { user: userId }
  if (query.status) {
    filter.status = query.status
  }
  if (query.search) {
    filter.title = { $regex: escapeRegex(query.search), $options: 'i' }
  }

  const sort = buildSortOption(query.sort)

  const [docs, total] = await Promise.all([
    RoomVisualization.find(filter)
      .populate({
        path: 'selectedFurniture.product',
        select: POPULATED_PRODUCT_SELECT,
      })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    RoomVisualization.countDocuments(filter),
  ])

  return {
    visualizations: docs.map((d) => serializeVisualization(d, { compact: true })),
    pagination: buildVisualizationPagination({ page, limit, total }),
  }
}

export async function getVisualizationByIdForUser(userId, id) {
  const doc = await findOwnedVisualization(userId, id, { populateProducts: true })
  return serializeVisualization(doc)
}

export async function updateVisualizationForUser(userId, id, updates) {
  const doc = await findOwnedVisualization(userId, id)

  const allowedFields = [
    'title',
    'roomType',
    'interiorStyle',
    'colorPreference',
    'placementInstructions',
  ]
  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      doc[field] = updates[field]
    }
  }

  await doc.save()
  const populated = await findOwnedVisualization(userId, id, { populateProducts: true })
  return serializeVisualization(populated)
}

export async function saveRoomImageMetadataForUser(userId, id, metadata) {
  const doc = await findOwnedVisualization(userId, id)

  if (doc.status === 'queued' || doc.status === 'processing') {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      'Cannot modify the room image while a visualization is processing.',
    )
  }

  if (!isTrustedCloudinaryUrl(metadata.originalImageUrl)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Room image URL must belong to the configured Cloudinary account over HTTPS.',
    )
  }

  const nextPublicId = String(metadata.originalImagePublicId || '').trim()
  if (
    nextPublicId &&
    (!isRoomVisualizationPublicId(nextPublicId) ||
      nextPublicId.startsWith('aureva/room-visualizations/generated/'))
  ) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Invalid room image storage reference.',
    )
  }

  doc.originalImageUrl = metadata.originalImageUrl
  doc.originalImagePublicId = nextPublicId
  doc.imageWidth = metadata.imageWidth ?? null
  doc.imageHeight = metadata.imageHeight ?? null
  doc.imageFormat = metadata.imageFormat || ''
  doc.imageSize = metadata.imageSize ?? null
  doc.status = computeReadinessStatus(doc)

  await doc.save()
  const populated = await findOwnedVisualization(userId, id, { populateProducts: true })
  return serializeVisualization(populated)
}

export async function updatePlacementAreasForUser(userId, id, placementAreas) {
  const doc = await findOwnedVisualization(userId, id)

  doc.placementAreas = placementAreas

  // Gracefully unassign any furniture pointing to a removed placement area
  const validAreaIds = new Set(placementAreas.map((area) => area.areaId))
  if (Array.isArray(doc.selectedFurniture)) {
    doc.selectedFurniture.forEach((item) => {
      if (
        item.assignedPlacementAreaId &&
        !validAreaIds.has(item.assignedPlacementAreaId)
      ) {
        item.assignedPlacementAreaId = null
      }
    })
  }

  await doc.save()
  const populated = await findOwnedVisualization(userId, id, { populateProducts: true })
  return serializeVisualization(populated)
}

/**
 * Validates every selected furniture item against real active MongoDB Product
 * documents, supported variants/colors, placement area references, and deduplicates.
 * Never trusts client-supplied prices or image URLs.
 */
export async function updateSelectedFurnitureForUser(userId, id, items) {
  const doc = await findOwnedVisualization(userId, id)
  const validAreaIds = new Set((doc.placementAreas || []).map((a) => a.areaId))

  if (items.length === 0) {
    doc.selectedFurniture = []
    doc.status = computeReadinessStatus(doc)
    await doc.save()
    return serializeVisualization(doc)
  }

  const uniqueProductIds = Array.from(new Set(items.map((item) => item.productId)))
  const productDocs = await Product.find({
    _id: { $in: uniqueProductIds },
  }).select(POPULATED_PRODUCT_SELECT)

  const productMap = new Map(productDocs.map((p) => [String(p._id), p]))

  const validatedEntries = []
  const seenKeys = new Set()

  for (const entry of items) {
    const product = productMap.get(String(entry.productId))
    if (!product) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Selected product "${entry.productId}" does not exist.`,
      )
    }

    if (product.isActive === false) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Product "${product.name}" is currently unavailable.`,
      )
    }

    // Validate placement area reference if provided
    const assignedAreaId = entry.assignedPlacementAreaId || null
    if (assignedAreaId && !validAreaIds.has(assignedAreaId)) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Placement area "${assignedAreaId}" does not exist on this design.`,
      )
    }

    // Validate variant ID if supplied
    let canonicalVariantId = null
    if (entry.selectedVariantId) {
      const variants = Array.isArray(product.variants) ? product.variants : []
      const matchedVariant = variants.find(
        (v) => String(v._id) === String(entry.selectedVariantId),
      )
      if (!matchedVariant) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          `Invalid variant "${entry.selectedVariantId}" for product "${product.name}".`,
        )
      }
      canonicalVariantId = String(matchedVariant._id)
    }

    // Validate color option if product defines availableColors
    let canonicalColor = entry.selectedColor || ''
    if (canonicalColor) {
      const colors = Array.isArray(product.availableColors)
        ? product.availableColors
        : []
      if (colors.length > 0) {
        const matchedColor = colors.find(
          (c) =>
            String(c.name || '').trim().toLowerCase() ===
            canonicalColor.trim().toLowerCase(),
        )
        if (!matchedColor) {
          throw new ApiError(
            HTTP_STATUS.BAD_REQUEST,
            `Color "${canonicalColor}" is not available for "${product.name}".`,
          )
        }
        canonicalColor = matchedColor.name
      }
    }

    const canonicalMaterial = entry.selectedMaterial || product.material || ''
    const key = selectionDedupKey({
      productId: product._id,
      selectedVariantId: canonicalVariantId,
      selectedColor: canonicalColor,
      selectedMaterial: canonicalMaterial,
    })

    if (seenKeys.has(key)) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Duplicate selection detected for "${product.name}". Adjust quantity instead.`,
      )
    }
    seenKeys.add(key)

    validatedEntries.push({
      product: product._id,
      productSlugSnapshot: product.slug || '',
      selectedVariantId: canonicalVariantId,
      selectedColor: canonicalColor,
      selectedMaterial: canonicalMaterial,
      assignedPlacementAreaId: assignedAreaId,
      quantity: entry.quantity || 1,
    })
  }

  doc.selectedFurniture = validatedEntries
  doc.status = computeReadinessStatus(doc)
  await doc.save()

  const populated = await findOwnedVisualization(userId, id, { populateProducts: true })
  return serializeVisualization(populated)
}

export async function toggleFavouriteVersionForUser(
  userId,
  id,
  versionId,
  isFavourite,
) {
  const doc = await findOwnedVisualization(userId, id)
  const version = (doc.generatedVersions || []).find(
    (v) => v.versionId === versionId,
  )
  if (!version) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Generated version not found')
  }

  if (version.status !== 'completed') {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Only completed versions can be marked as favourite.',
    )
  }

  version.isFavourite = Boolean(isFavourite)
  await doc.save()

  const populated = await findOwnedVisualization(userId, id, { populateProducts: true })
  return serializeVisualization(populated)
}

async function safelyDeleteVisualizationAsset(publicId, excludeVisualizationId) {
  await deleteOwnedRoomVisualizationAsset(publicId, excludeVisualizationId)
}

export async function deleteVersionForUser(userId, id, versionId) {
  const doc = await findOwnedVisualization(userId, id)
  const target = (doc.generatedVersions || []).find(
    (v) => v.versionId === versionId,
  )
  if (!target) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Generated version not found')
  }

  const publicIdToClean = target.generatedImagePublicId || ''
  doc.generatedVersions = doc.generatedVersions.filter(
    (v) => v.versionId !== versionId,
  )

  if (doc.generatedVersions.length === 0 && doc.status === 'completed') {
    doc.status = computeReadinessStatus({
      ...doc.toObject(),
      status: 'draft',
    })
  }

  await doc.save()

  if (publicIdToClean) {
    await safelyDeleteVisualizationAsset(publicIdToClean, doc._id)
  }

  const populated = await findOwnedVisualization(userId, id, { populateProducts: true })
  return serializeVisualization(populated)
}

export async function deleteVisualizationForUser(userId, id) {
  const doc = await findOwnedVisualization(userId, id)
  const generatedPublicIds = (doc.generatedVersions || [])
    .map((v) => v.generatedImagePublicId)
    .filter(Boolean)
  const originalPublicId = doc.originalImagePublicId || ''

  await RoomVisualization.deleteOne({ _id: doc._id, user: userId })

  // Best-effort cleanup of visualization-only Cloudinary assets (never product images)
  for (const pid of [originalPublicId, ...generatedPublicIds]) {
    if (pid) {
      await safelyDeleteVisualizationAsset(pid, doc._id)
    }
  }

  return { id: String(doc._id), deleted: true }
}

/**
 * Generation preparation entrypoint.
 * Future queue integration point: replace synchronous provider invocation with
 * a background job enqueue (BullMQ/Agenda/etc.) storing jobId on the document.
 *
 * Strictly NEVER marks a visualization completed without a real generated image.
 */
export async function requestVisualizationGenerationForUser(userId, id) {
  return executeVisualizationGeneration({
    userId,
    visualizationId: id,
    serializeVisualization,
  })
}
