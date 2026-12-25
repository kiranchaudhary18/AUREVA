import { FURNITURE_ASSETS } from './furnitureAssets.js'
import { ROOM_LAYOUTS } from './houseLayout.js'

/**
 * Pure placement physics, room boundary, doorway clearance, and collision
 * validation engine for AUREVA Interactive 3D Furniture Placement (Step 13).
 *
 * Pure JS module (zero JSX/Three imports) for direct Node/Vitest validation.
 */

export const ARRANGEMENT_STORAGE_KEY = 'aureva_room_arrangements'

const WALL_MARGIN = 0.2
const MIN_FURNITURE_SPACING = 0.06
const ROTATION_STEP_RAD = (15 * Math.PI) / 180 // 15-degree crisp increments

// Approximate real-world footprints [widthX, depthZ] matching procedural furniture assemblies (meters)
export const FURNITURE_FOOTPRINTS = Object.freeze({
  'arlo-lounge-sofa': [2.72, 0.94],
  'nordic-oak-coffee-table': [1.42, 0.76],
  'haven-accent-chair': [0.78, 0.76],
  'milo-lounge-chair': [0.84, 0.84],
  'aura-floor-lamp': [0.52, 0.52],
  'terra-console-table': [1.45, 0.42],
  'solace-king-bed': [2.22, 2.24],
  'kova-nightstand': [0.56, 0.46],
  'haven-bedside-table': [0.56, 0.46],
  'luna-table-lamp': [0.24, 0.24],
  'camden-wardrobe': [2.16, 0.62],
  'forma-dining-table': [2.32, 1.02],
  'vera-dining-chair': [0.48, 0.48],
  'luna-dining-chair': [0.48, 0.48],
  'elara-sideboard': [2.02, 0.46],
  'siena-wall-mirror': [0.96, 0.14],
  'siena-travertine-console': [1.48, 0.38],
  'atlas-office-desk': [1.92, 0.78],
  'oslo-bookshelf': [1.92, 0.38],
})

// Doorway clearance zones (world XZ AABBs) to avoid blocking passages between rooms
export const DOORWAY_CLEARANCE_ZONES = Object.freeze([
  { id: 'living-dining', roomIds: ['living-room', 'dining-room'], minX: -0.75, maxX: 0.75, minZ: 1.65, maxZ: 3.95 },
  { id: 'living-bedroom', roomIds: ['living-room', 'bedroom'], minX: -2.4, maxX: -0.8, minZ: -0.85, maxZ: 0.45 },
  { id: 'dining-workspace', roomIds: ['dining-room', 'workspace'], minX: 0.8, maxX: 2.4, minZ: -0.85, maxZ: 0.45 },
  { id: 'bedroom-workspace', roomIds: ['bedroom', 'workspace'], minX: -0.75, maxX: 0.75, minZ: -2.9, maxZ: -1.4 },
])

export function getRotationStepRad() {
  return ROTATION_STEP_RAD
}

export function getFurnitureFootprint(asset) {
  if (!asset) return [0.8, 0.8]
  const slug = asset.productSlug
  if (slug && FURNITURE_FOOTPRINTS[slug]) return FURNITURE_FOOTPRINTS[slug]
  if (asset.category === 'Beds') return [2.1, 2.2]
  if (asset.category === 'Tables') return [1.4, 0.8]
  if (asset.category === 'Storage') return [1.2, 0.5]
  if (asset.category === 'Lighting') return [0.45, 0.45]
  return [0.75, 0.75]
}

export function getRoomBounds(roomId) {
  const layout = ROOM_LAYOUTS[roomId]
  if (!layout) {
    return { minX: -6.8, maxX: 6.8, minZ: -5.4, maxZ: 5.4 }
  }
  const [cx, , cz] = layout.center
  const [w, d] = layout.size
  return {
    minX: cx - w / 2 + WALL_MARGIN,
    maxX: cx + w / 2 - WALL_MARGIN,
    minZ: cz - d / 2 + WALL_MARGIN,
    maxZ: cz + d / 2 - WALL_MARGIN,
  }
}

export function getOrientedHalfExtents(width, depth, rotationY = 0) {
  const c = Math.abs(Math.cos(rotationY))
  const s = Math.abs(Math.sin(rotationY))
  return {
    hx: (width * c + depth * s) / 2,
    hz: (width * s + depth * c) / 2,
  }
}

export function clampToRoomBounds(position, width, depth, rotationY, roomId) {
  const bounds = getRoomBounds(roomId)
  const { hx, hz } = getOrientedHalfExtents(width, depth, rotationY)
  const safeX = Math.max(
    bounds.minX + hx,
    Math.min(bounds.maxX - hx, Number(position[0]) || 0),
  )
  const safeZ = Math.max(
    bounds.minZ + hz,
    Math.min(bounds.maxZ - hz, Number(position[2]) || 0),
  )
  const safeY = Math.max(0, Number(position[1]) || 0)
  return [Number(safeX.toFixed(3)), Number(safeY.toFixed(3)), Number(safeZ.toFixed(3))]
}

function aabbOverlaps(a, b, spacing = 0) {
  return (
    a.minX - spacing < b.maxX &&
    a.maxX + spacing > b.minX &&
    a.minZ - spacing < b.maxZ &&
    a.maxZ + spacing > b.minZ
  )
}

function makeBox(position, width, depth, rotationY) {
  const { hx, hz } = getOrientedHalfExtents(width, depth, rotationY)
  return {
    minX: position[0] - hx,
    maxX: position[0] + hx,
    minZ: position[2] - hz,
    maxZ: position[2] + hz,
  }
}

/**
 * Validates candidate placement against floor, walls, doorway clearance, and
 * other visible non-wall-mounted furniture in the same room.
 */
export function validatePlacement(candidate, otherItems = [], roomId) {
  if (!candidate || !candidate.position) {
    return { valid: false, reason: 'Invalid placement coordinates.', collidingId: null }
  }

  // Wall-mounted decor (mirrors) or table lamps skip floor-box overlap checks
  if (candidate.category === 'Decor' && candidate.productSlug === 'siena-wall-mirror') {
    return { valid: true, reason: null, collidingId: null }
  }
  if (candidate.productSlug === 'luna-table-lamp') {
    return { valid: true, reason: null, collidingId: null }
  }

  if (candidate.position[1] < -0.01) {
    return { valid: false, reason: 'Furniture cannot sit below floor level.', collidingId: null }
  }

  const [w, d] = candidate.footprint || getFurnitureFootprint(candidate)
  const rotY = Number(candidate.rotationY || 0)
  const bounds = getRoomBounds(roomId)
  const box = makeBox(candidate.position, w, d, rotY)

  if (
    box.minX < bounds.minX - 0.02 ||
    box.maxX > bounds.maxX + 0.02 ||
    box.minZ < bounds.minZ - 0.02 ||
    box.maxZ > bounds.maxZ + 0.02
  ) {
    return { valid: false, reason: 'Too close to room wall or boundary.', collidingId: null }
  }

  // Check doorway clearance zones belonging to this room
  for (const dz of DOORWAY_CLEARANCE_ZONES) {
    if (!dz.roomIds.includes(roomId)) continue
    if (aabbOverlaps(box, dz, 0)) {
      return { valid: false, reason: 'Blocks a doorway passage.', collidingId: dz.id }
    }
  }

  // Check overlap against other furniture in the same room
  for (const other of otherItems) {
    const otherId = other.furnitureId || other.id
    if (otherId === (candidate.furnitureId || candidate.id)) continue
    if (other.roomId !== roomId) continue
    if (other.productSlug === 'siena-wall-mirror' || other.productSlug === 'luna-table-lamp') {
      continue
    }
    const [ow, od] = other.footprint || getFurnitureFootprint(other)
    const oRotY = Number(other.rotationY ?? other.rotation?.[1] ?? 0)
    const oBox = makeBox(other.position, ow, od, oRotY)
    if (aabbOverlaps(box, oBox, MIN_FURNITURE_SPACING)) {
      return {
        valid: false,
        reason: `Overlaps ${other.displayName || 'another piece'}.`,
        collidingId: otherId,
      }
    }
  }

  return { valid: true, reason: null, collidingId: null }
}

/**
 * Returns real alternative AUREVA furniture assets in the same room & compatible
 * category for safe Replace preview/confirmation.
 */
export function getReplacementAlternatives(asset) {
  if (!asset) return []
  return FURNITURE_ASSETS.filter(
    (item) =>
      item.roomId === asset.roomId &&
      item.productSlug &&
      item.productSlug !== asset.productSlug &&
      (item.category === asset.category ||
        (asset.category === 'Seating' && item.category === 'Seating')),
  )
}

export function sanitizeArrangementData(raw) {
  if (!raw || typeof raw !== 'object') {
    return { overrides: {}, removedIds: [] }
  }
  const overrides = {}
  if (raw.overrides && typeof raw.overrides === 'object') {
    for (const [fid, entry] of Object.entries(raw.overrides)) {
      if (!entry || typeof entry !== 'object' || !Array.isArray(entry.position)) continue
      overrides[fid] = {
        furnitureId: fid,
        productSlug: typeof entry.productSlug === 'string' ? entry.productSlug : null,
        roomId: typeof entry.roomId === 'string' ? entry.roomId : 'living-room',
        position: [
          Number(entry.position[0]) || 0,
          Math.max(0, Number(entry.position[1]) || 0),
          Number(entry.position[2]) || 0,
        ],
        rotationY: Number(entry.rotationY) || 0,
        scale: Array.isArray(entry.scale) ? entry.scale.slice(0, 3) : [1, 1, 1],
        variant: typeof entry.variant === 'string' ? entry.variant : '',
        status: entry.status === 'confirmed' ? 'confirmed' : 'draft',
      }
    }
  }
  const removedIds = Array.isArray(raw.removedIds)
    ? Array.from(new Set(raw.removedIds.filter((id) => typeof id === 'string')))
    : []
  return { overrides, removedIds }
}
