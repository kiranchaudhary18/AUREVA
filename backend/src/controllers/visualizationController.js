import { HTTP_STATUS } from '../constants/httpStatus.js'
import { VISUALIZATION_ROOM_TYPES } from '../models/RoomVisualization.js'
import { executeGuestVisualizationPreview } from '../services/visualizationGenerationService.js'
import {
  createVisualizationForUser,
  deleteVersionForUser,
  deleteVisualizationForUser,
  getVisualizationByIdForUser,
  listVisualizationsForUser,
  requestVisualizationGenerationForUser,
  saveRoomImageMetadataForUser,
  toggleFavouriteVersionForUser,
  updatePlacementAreasForUser,
  updateSelectedFurnitureForUser,
  updateVisualizationForUser,
} from '../services/visualizationService.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

function parseJsonField(raw, fallback, label) {
  if (raw === undefined || raw === null || raw === '') return fallback
  if (typeof raw !== 'string') return raw
  try {
    return JSON.parse(raw)
  } catch {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, `Invalid ${label} JSON payload.`)
  }
}

export const generateGuestPreview = asyncHandler(async (req, res) => {
  const roomType = String(req.body?.roomType || 'living-room').trim()
  const safeRoomType = VISUALIZATION_ROOM_TYPES.includes(roomType)
    ? roomType
    : 'living-room'

  const rawFurniture = parseJsonField(
    req.body?.selectedFurniture,
    [],
    'selectedFurniture',
  )
  const rawPlacements = parseJsonField(
    req.body?.placementAreas,
    [],
    'placementAreas',
  )

  if (!Array.isArray(rawFurniture) || rawFurniture.length > 30) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid selectedFurniture list.')
  }
  if (!Array.isArray(rawPlacements) || rawPlacements.length > 20) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid placementAreas list.')
  }

  // Map guest furniture payload strictly to expected fields (never trust prices/URLs)
  const selectedFurniture = rawFurniture.map((item) => ({
    product: String(item?.productId || item?.product || '').trim(),
    selectedVariantId: item?.selectedVariantId || null,
    selectedColor: String(item?.selectedColor || '').trim().slice(0, 80),
    selectedMaterial: String(item?.selectedMaterial || '').trim().slice(0, 100),
    assignedPlacementAreaId: item?.assignedPlacementAreaId || null,
    quantity: Math.max(1, Math.min(20, Math.floor(Number(item?.quantity) || 1))),
  }))

  const result = await executeGuestVisualizationPreview({
    file: req.file,
    roomType: safeRoomType,
    interiorStyle: String(req.body?.interiorStyle || '').trim().slice(0, 80),
    colorPreference: String(req.body?.colorPreference || '').trim().slice(0, 80),
    placementInstructions: String(req.body?.placementInstructions || '')
      .trim()
      .slice(0, 1000),
    placementAreas: rawPlacements,
    selectedFurniture,
  })

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: result.message,
    data: result,
  })
})

export const createVisualization = asyncHandler(async (req, res) => {
  const visualization = await createVisualizationForUser(req.authUserId, req.body)

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Visualization draft created successfully',
    data: { visualization },
  })
})

export const listVisualizations = asyncHandler(async (req, res) => {
  const result = await listVisualizationsForUser(req.authUserId, req.validatedQuery)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Visualizations fetched successfully',
    data: result,
  })
})

export const getVisualization = asyncHandler(async (req, res) => {
  const visualization = await getVisualizationByIdForUser(
    req.authUserId,
    req.params.id,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Visualization fetched successfully',
    data: { visualization },
  })
})

export const updateVisualization = asyncHandler(async (req, res) => {
  const visualization = await updateVisualizationForUser(
    req.authUserId,
    req.params.id,
    req.body,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Visualization updated successfully',
    data: { visualization },
  })
})

export const deleteVisualization = asyncHandler(async (req, res) => {
  const result = await deleteVisualizationForUser(req.authUserId, req.params.id)

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Visualization deleted successfully',
    data: result,
  })
})

export const saveRoomImage = asyncHandler(async (req, res) => {
  const visualization = await saveRoomImageMetadataForUser(
    req.authUserId,
    req.params.id,
    req.body,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Room image metadata saved successfully',
    data: { visualization },
  })
})

export const updatePlacements = asyncHandler(async (req, res) => {
  const visualization = await updatePlacementAreasForUser(
    req.authUserId,
    req.params.id,
    req.body.placementAreas,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Placement areas updated successfully',
    data: { visualization },
  })
})

export const updateFurniture = asyncHandler(async (req, res) => {
  const visualization = await updateSelectedFurnitureForUser(
    req.authUserId,
    req.params.id,
    req.body.selectedFurniture,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Selected furniture updated successfully',
    data: { visualization },
  })
})

export const toggleFavouriteVersion = asyncHandler(async (req, res) => {
  const visualization = await toggleFavouriteVersionForUser(
    req.authUserId,
    req.params.id,
    req.params.versionId,
    req.body.isFavourite,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Version favourite status updated successfully',
    data: { visualization },
  })
})

export const deleteVersion = asyncHandler(async (req, res) => {
  const visualization = await deleteVersionForUser(
    req.authUserId,
    req.params.id,
    req.params.versionId,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Visualization version deleted successfully',
    data: { visualization },
  })
})

export const requestGeneration = asyncHandler(async (req, res) => {
  const result = await requestVisualizationGenerationForUser(
    req.authUserId,
    req.params.id,
  )

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: result.message,
    data: result,
  })
})
