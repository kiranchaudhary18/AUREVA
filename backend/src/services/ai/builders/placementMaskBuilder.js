import { HTTP_STATUS } from '../../../constants/httpStatus.js'
import { ApiError } from '../../../utils/ApiError.js'
import {
  percentBoxToPixelBox,
  percentPolygonToPixelPolygon,
} from '../utils/imageProcessing.js'

function isPercent(value) {
  return Number.isFinite(value) && value >= 0 && value <= 100
}

/**
 * Validates normalized [0..100] rectangle and polygon placement areas and
 * prepares structured mask metadata (without generating fake masks).
 */
export function buildPlacementMasks({
  placementAreas = [],
  furnitureReferences = [],
  imageWidth = null,
  imageHeight = null,
}) {
  if (!Array.isArray(placementAreas) || placementAreas.length === 0) {
    return {
      hasExplicitAreas: false,
      areas: [],
      maskSpecs: [],
    }
  }

  const areaIdSet = new Set()
  const preparedAreas = []
  const maskSpecs = []

  for (const area of placementAreas) {
    if (!area?.areaId || areaIdSet.has(area.areaId)) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Invalid or duplicate placement areaId "${area?.areaId || ''}".`,
      )
    }
    areaIdSet.add(area.areaId)

    let normalizedCoords = null
    let pixelBounds = null

    if (area.selectionType === 'rectangle') {
      const { x, y, width, height } = area.coordinates || {}
      if (
        !isPercent(x) ||
        !isPercent(y) ||
        !isPercent(width) ||
        !isPercent(height) ||
        width <= 0 ||
        height <= 0 ||
        x + width > 100.01 ||
        y + height > 100.01
      ) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          `Placement area "${area.areaName || area.areaId}" has invalid rectangle coordinates.`,
        )
      }
      normalizedCoords = { x, y, width, height }
      pixelBounds = percentBoxToPixelBox(normalizedCoords, imageWidth, imageHeight)
    } else if (area.selectionType === 'polygon') {
      const pts = area.coordinates?.points
      if (
        !Array.isArray(pts) ||
        pts.length < 3 ||
        !pts.every((p) => isPercent(p?.x) && isPercent(p?.y))
      ) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          `Placement area "${area.areaName || area.areaId}" has invalid polygon coordinates.`,
        )
      }
      normalizedCoords = { points: pts.map((p) => ({ x: p.x, y: p.y })) }
      pixelBounds = percentPolygonToPixelPolygon(
        normalizedCoords.points,
        imageWidth,
        imageHeight,
      )
    } else {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Unsupported placement selectionType "${area.selectionType}".`,
      )
    }

    const assignedProducts = furnitureReferences.filter(
      (ref) => ref.assignedPlacementAreaId === area.areaId,
    )

    preparedAreas.push({
      areaId: area.areaId,
      areaName: area.areaName || 'Selected Area',
      furnitureType: area.furnitureType || 'Not decided yet',
      selectionType: area.selectionType,
      coordinates: normalizedCoords,
      placementInstructions: String(area.placementInstructions || '').trim(),
      assignedProductIds: assignedProducts.map((p) => p.productId),
    })

    maskSpecs.push({
      areaId: area.areaId,
      selectionType: area.selectionType,
      normalizedCoordinates: normalizedCoords,
      pixelGeometry: pixelBounds,
      // Real PNG alpha masks will be rendered in Step 10 when connecting OpenAI
      maskBuffer: null,
    })
  }

  // Verify no furniture references a nonexistent placement area
  for (const ref of furnitureReferences) {
    if (
      ref.assignedPlacementAreaId &&
      !areaIdSet.has(ref.assignedPlacementAreaId)
    ) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Product "${ref.name}" references unknown placement area "${ref.assignedPlacementAreaId}".`,
      )
    }
  }

  return {
    hasExplicitAreas: true,
    areas: preparedAreas,
    maskSpecs,
  }
}
