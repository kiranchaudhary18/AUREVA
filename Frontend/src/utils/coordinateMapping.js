/**
 * Coordinate Mapping & Selection Geometry Utilities for AUREVA AI Room Visualizer.
 *
 * COORDINATE CONVENTION:
 * - All coordinates are stored as normalized percentages in `[0, 100]`
 *   relative to the NATURAL (unrotated, unzoomed) uploaded room image.
 *   - (0, 0)     = top-left corner of the original image
 *   - (100, 100) = bottom-right corner of the original image
 *
 * - Rectangle selection coordinates:
 *   `{ x, y, width, height }` where `x + width <= 100` and `y + height <= 100`.
 *
 * - Polygon selection coordinates:
 *   `{ points: [{ x, y }, ...] }` with >= 3 vertices.
 *
 * Because the image and overlay share the exact same fitted inner stage with
 * CSS `transform: scale(zoom) rotate(rotationDeg)`, stored coordinates remain
 * invariant across viewport resizes, mobile rotation, zoom, and image rotation.
 */

export function clampPercent(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0
  return Math.max(0, Math.min(100, num))
}

export function roundCoord(value) {
  return Math.round(clampPercent(value) * 10) / 10
}

/**
 * Computes the largest unscaled stage size (`width`, `height`) that fits inside
 * a container (`containerWidth`, `containerHeight`) while preserving the image's
 * aspect ratio even when rotated by 90° or 270°.
 */
export function computeFittedStage({
  naturalWidth,
  naturalHeight,
  containerWidth,
  containerHeight,
  rotationDeg = 0,
}) {
  if (!naturalWidth || !naturalHeight || !containerWidth || !containerHeight) {
    return null
  }

  const normalizedRot = ((rotationDeg % 360) + 360) % 360
  const isQuarterTurn = normalizedRot === 90 || normalizedRot === 270

  // Bounding box of the rotated rectangle determines max uniform scale factor
  const ratio = naturalWidth / naturalHeight
  const effectiveW = isQuarterTurn ? 1 / ratio : ratio
  const effectiveH = 1

  const scaleByW = containerWidth / effectiveW
  const scaleByH = containerHeight / effectiveH
  const baseHeight = Math.min(scaleByW, scaleByH)

  if (isQuarterTurn) {
    // At 90°/270° rotated natural height spans containerWidth, natural width spans containerHeight
    const height = baseHeight / ratio
    const width = baseHeight
    return {
      width: Math.max(1, width),
      height: Math.max(1, height),
    }
  }

  return {
    width: Math.max(1, baseHeight * ratio),
    height: Math.max(1, baseHeight),
  }
}

/**
 * Converts a pointer event's viewport coordinates `(clientX, clientY)` into
 * normalized natural-image percentages `[0, 100]`, accurately reversing CSS
 * zoom and rotation around the shared stage's center.
 */
export function clientToImagePercent({
  clientX,
  clientY,
  stageCenterX,
  stageCenterY,
  stageWidth,
  stageHeight,
  zoom = 1,
  rotationDeg = 0,
}) {
  if (!stageWidth || !stageHeight || !zoom) return null

  const dx = (clientX - stageCenterX) / zoom
  const dy = (clientY - stageCenterY) / zoom

  const rad = (-rotationDeg * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)

  const localX = dx * cos - dy * sin
  const localY = dx * sin + dy * cos

  return {
    x: roundCoord(((localX + stageWidth / 2) / stageWidth) * 100),
    y: roundCoord(((localY + stageHeight / 2) / stageHeight) * 100),
  }
}

export function normalizeRect(p1, p2) {
  const x = Math.min(clampPercent(p1.x), clampPercent(p2.x))
  const y = Math.min(clampPercent(p1.y), clampPercent(p2.y))
  const width = Math.min(100 - x, Math.abs(clampPercent(p2.x) - clampPercent(p1.x)))
  const height = Math.min(100 - y, Math.abs(clampPercent(p2.y) - clampPercent(p1.y)))
  return {
    x: roundCoord(x),
    y: roundCoord(y),
    width: roundCoord(width),
    height: roundCoord(height),
  }
}

export function moveRect(rect, deltaX, deltaY) {
  const width = clampPercent(rect.width)
  const height = clampPercent(rect.height)
  const nextX = Math.max(0, Math.min(100 - width, rect.x + deltaX))
  const nextY = Math.max(0, Math.min(100 - height, rect.y + deltaY))
  return {
    x: roundCoord(nextX),
    y: roundCoord(nextY),
    width: roundCoord(width),
    height: roundCoord(height),
  }
}

export function resizeRect(rect, handle, point, minSize = 4) {
  const left = rect.x
  const right = rect.x + rect.width
  const top = rect.y
  const bottom = rect.y + rect.height
  const px = clampPercent(point.x)
  const py = clampPercent(point.y)

  let nextLeft = left
  let nextRight = right
  let nextTop = top
  let nextBottom = bottom

  if (handle.includes('w')) nextLeft = Math.min(px, right - minSize)
  if (handle.includes('e')) nextRight = Math.max(px, left + minSize)
  if (handle.includes('n')) nextTop = Math.min(py, bottom - minSize)
  if (handle.includes('s')) nextBottom = Math.max(py, top + minSize)

  return {
    x: roundCoord(nextLeft),
    y: roundCoord(nextTop),
    width: roundCoord(Math.max(minSize, nextRight - nextLeft)),
    height: roundCoord(Math.max(minSize, nextBottom - nextTop)),
  }
}

export function getSelectionAnchor(selection) {
  if (!selection?.coordinates) return { x: 50, y: 50 }
  if (selection.selectionType === 'polygon') {
    const pts = selection.coordinates.points || []
    if (pts.length === 0) return { x: 50, y: 50 }
    const sum = pts.reduce(
      (acc, p) => ({ x: acc.x + Number(p.x || 0), y: acc.y + Number(p.y || 0) }),
      { x: 0, y: 0 },
    )
    return {
      x: roundCoord(sum.x / pts.length),
      y: roundCoord(sum.y / pts.length),
    }
  }
  const { x = 0, y = 0, width = 0, height = 0 } = selection.coordinates
  return {
    x: roundCoord(x + width / 2),
    y: roundCoord(y + height / 2),
  }
}

export function isValidSelection(selection) {
  if (!selection || !selection.coordinates) return false
  if (selection.selectionType === 'rectangle') {
    const { x, y, width, height } = selection.coordinates
    return (
      Number.isFinite(x) &&
      Number.isFinite(y) &&
      Number.isFinite(width) &&
      Number.isFinite(height) &&
      x >= 0 &&
      y >= 0 &&
      width >= 3 &&
      height >= 3 &&
      x + width <= 100.1 &&
      y + height <= 100.1
    )
  }
  if (selection.selectionType === 'polygon') {
    const pts = selection.coordinates.points
    return (
      Array.isArray(pts) &&
      pts.length >= 3 &&
      pts.every(
        (p) =>
          Number.isFinite(p?.x) &&
          Number.isFinite(p?.y) &&
          p.x >= 0 &&
          p.x <= 100 &&
          p.y >= 0 &&
          p.y <= 100,
      )
    )
  }
  return false
}

export function polygonPointsToSvgString(points = []) {
  return points.map((p) => `${p.x},${p.y}`).join(' ')
}

/**
 * Prepares the clean, normalized frontend payload for future backend submission
 * (Cloudinary upload + MongoDB RoomVisualization + AI Provider).
 * Never mutates the original uploaded File or embeds huge base64 strings.
 */
export function buildVisualizerPayload({
  roomImage,
  roomType,
  furnitureTypes,
  interiorStyle,
  colorPreference,
  placementInstructions,
  selections,
  selectedProducts,
  rotationDeg = 0,
}) {
  return {
    originalImageFile: roomImage?.file || null,
    imageMetadata: roomImage
      ? {
          name: roomImage.name,
          size: roomImage.size,
          mimeType: roomImage.type,
          naturalWidth: roomImage.width,
          naturalHeight: roomImage.height,
          previewRotationDeg: rotationDeg,
        }
      : null,
    roomType,
    furnitureTypes: [...(furnitureTypes || [])],
    interiorStyle: interiorStyle || '',
    colorPreference: colorPreference || '',
    placementInstructions: (placementInstructions || '').trim(),
    placementSelections: (selections || []).map((sel) => ({
      selectionId: sel.selectionId,
      areaName: sel.areaName,
      furnitureType: sel.furnitureType,
      selectionType: sel.selectionType,
      coordinates: sel.coordinates,
      placementInstructions: (sel.placementInstructions || '').trim(),
    })),
    selectedProducts: (selectedProducts || []).map((item) => ({
      productId: item.productId || item.mongoId || item.id,
      productSlug: item.productSlug || item.slug || item.id,
      selectedVariantId: item.selectedVariantId || null,
      selectedColor: item.selectedColor || '',
      selectedMaterial: item.selectedMaterial || '',
      placementAreaId: item.placementAreaId || null,
      quantity: Math.max(1, Number(item.quantity) || 1),
      referenceImageUrl: item.referenceImageUrl || item.image || '',
    })),
  }
}
