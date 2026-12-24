/**
 * Lightweight image metadata & geometry helpers for future AI editing adapters.
 * Does NOT generate fake edits or fake masks.
 */

export function computeAspectRatio(width, height) {
  const w = Number(width)
  const h = Number(height)
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return null
  }
  return Number((w / h).toFixed(4))
}

export function percentBoxToPixelBox(rect, imageWidth, imageHeight) {
  const w = Number(imageWidth)
  const h = Number(imageHeight)
  if (!rect || !Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return null
  }
  return {
    x: Math.round((rect.x / 100) * w),
    y: Math.round((rect.y / 100) * h),
    width: Math.max(1, Math.round((rect.width / 100) * w)),
    height: Math.max(1, Math.round((rect.height / 100) * h)),
  }
}

export function percentPolygonToPixelPolygon(points, imageWidth, imageHeight) {
  const w = Number(imageWidth)
  const h = Number(imageHeight)
  if (
    !Array.isArray(points) ||
    points.length < 3 ||
    !Number.isFinite(w) ||
    !Number.isFinite(h) ||
    w <= 0 ||
    h <= 0
  ) {
    return null
  }
  return points.map((p) => ({
    x: Math.round((p.x / 100) * w),
    y: Math.round((p.y / 100) * h),
  }))
}
