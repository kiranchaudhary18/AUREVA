import { getSlotKey } from './roomStarterFurniture.js'

export const AVATAR_RADIUS = 0.24

/**
 * Exact half-extents [halfW, halfD] (in meters, at scale=1) matching
 * the real rendered 3D geometry in `StoreFurnitureMesh.jsx`.
 */
export const PRODUCT_FOOTPRINTS = Object.freeze({
  'camden-wardrobe': [0.98, 0.29],
  'elara-sideboard': [0.94, 0.23],
  'kova-nightstand': [0.27, 0.23],
  'haven-bedside-table': [0.27, 0.23],
  'atlas-office-desk': [0.88, 0.37],
  'arlo-lounge-sofa': [1.23, 0.45],
  'cove-outdoor-sofa': [1.23, 0.45],
  'nordic-oak-coffee-table': [0.65, 0.35],
  'terra-console-table': [0.69, 0.19],
  'siena-travertine-console': [0.69, 0.19],
  'milo-lounge-chair': [0.41, 0.41],
  'haven-accent-chair': [0.36, 0.34],
  'vera-dining-chair': [0.23, 0.22],
  'luna-dining-chair': [0.23, 0.22],
  'aura-floor-lamp': [0.24, 0.24],
  'luna-table-lamp': [0.17, 0.17],
  'solace-king-bed': [1.05, 1.06],
  'forma-dining-table': [1.08, 0.48],
  'oslo-bookshelf': [0.86, 0.18],
})

const DEFAULT_FOOTPRINT = [0.45, 0.45]

export function getProductFootprint(slug, scale = 1) {
  const [hw, hd] = PRODUCT_FOOTPRINTS[slug] || DEFAULT_FOOTPRINT
  const s = Number.isFinite(scale) && scale > 0 ? scale : 1
  return { halfW: hw * s, halfD: hd * s }
}

/**
 * Builds oriented bounding box (OBB) colliders for every solid piece in the room:
 * active store furniture + fixed kitchen counter + bathroom vanity/WC fixtures.
 */
export function buildRoomColliders({
  room,
  starterSlots = [],
  furnitureOverrides = {},
  showFurniture = true,
} = {}) {
  const colliders = []
  if (!room) return colliders

  const w = Number(room.width || 4.5)
  const d = Number(room.depth || 4.0)
  const backWallZ = -d / 2 + 0.07

  if (showFurniture && Array.isArray(starterSlots)) {
    for (const slot of starterSlots) {
      const slotKey = getSlotKey(room.roomId, slot.slotId)
      const override = furnitureOverrides[slotKey]
      const activeSlug = override?.slug || slot.defaultSlug
      const effPos = Array.isArray(override?.position) ? override.position : slot.position
      const effRot =
        typeof override?.rotationY === 'number' ? override.rotationY : slot.rotationY || 0
      const { halfW, halfD } = getProductFootprint(activeSlug, slot.scale)
      colliders.push({
        id: slotKey,
        x: effPos?.[0] || 0,
        z: effPos?.[2] || 0,
        halfW,
        halfD,
        rotationY: effRot,
      })
    }
  }

  // Solid kitchen counter along back wall
  if (room.hasKitchenCounter) {
    colliders.push({
      id: `${room.roomId}::kitchen-counter`,
      x: 0,
      z: backWallZ + 0.42,
      halfW: w * 0.39,
      halfD: 0.34,
      rotationY: 0,
    })
  }

  // Solid bathroom vanity & WC
  if (room.hasBathFixtures) {
    colliders.push({
      id: `${room.roomId}::bath-vanity`,
      x: -w * 0.24,
      z: backWallZ + 0.36,
      halfW: 0.35,
      halfD: 0.25,
      rotationY: 0,
    })
    colliders.push({
      id: `${room.roomId}::bath-wc`,
      x: 0,
      z: backWallZ + 0.44,
      halfW: 0.2,
      halfD: 0.26,
      rotationY: 0,
    })
  }

  return colliders
}

/**
 * Resolves a 2D circle `(px, pz, radius)` against a rotated rectangle (OBB).
 * Returns the pushed-out `[x, z]` position so the human stops flush against
 * tables/chairs/desks and slides naturally along edges instead of clipping inside.
 */
export function resolveCircleOBB(px, pz, radius, box) {
  const cos = Math.cos(box.rotationY || 0)
  const sin = Math.sin(box.rotationY || 0)
  const dx = px - box.x
  const dz = pz - box.z

  // Transform point into box's local space (matching Three.js Y-rotation convention)
  const localX = cos * dx - sin * dz
  const localZ = sin * dx + cos * dz

  // Nearest point on box to circle center
  const clampedX = Math.max(-box.halfW, Math.min(box.halfW, localX))
  const clampedZ = Math.max(-box.halfD, Math.min(box.halfD, localZ))

  const diffX = localX - clampedX
  const diffZ = localZ - clampedZ
  const distSq = diffX * diffX + diffZ * diffZ

  if (distSq >= radius * radius) {
    return { x: px, z: pz, hit: false }
  }

  let pushLocalX = 0
  let pushLocalZ = 0

  if (distSq > 0.000001) {
    const dist = Math.sqrt(distSq)
    const overlap = radius - dist
    pushLocalX = (diffX / dist) * overlap
    pushLocalZ = (diffZ / dist) * overlap
  } else {
    // Center is strictly inside the box — push out along shallowest face!
    const penLeft = localX + box.halfW
    const penRight = box.halfW - localX
    const penBack = localZ + box.halfD
    const penFront = box.halfD - localZ
    const minPen = Math.min(penLeft, penRight, penBack, penFront)

    if (minPen === penFront) pushLocalZ = penFront + radius
    else if (minPen === penBack) pushLocalZ = -(penBack + radius)
    else if (minPen === penRight) pushLocalX = penRight + radius
    else pushLocalX = -(penLeft + radius)
  }

  // Transform push vector back to room world space (inverse Y-rotation)
  const worldPushX = cos * pushLocalX + sin * pushLocalZ
  const worldPushZ = -sin * pushLocalX + cos * pushLocalZ

  return { x: px + worldPushX, z: pz + worldPushZ, hit: true }
}

/**
 * Multi-pass collision resolution against all solid room furniture + floor walls.
 */
export function resolveAvatarCollisions(
  x,
  z,
  colliders = [],
  roomBounds = null,
  radius = AVATAR_RADIUS,
  ignoreId = null,
) {
  let cx = x
  let cz = z
  let hitAny = false

  for (let pass = 0; pass < 3; pass += 1) {
    let passHit = false
    for (let i = 0; i < colliders.length; i += 1) {
      const box = colliders[i]
      if (ignoreId && box.id === ignoreId) continue
      const res = resolveCircleOBB(cx, cz, radius, box)
      if (res.hit) {
        cx = res.x
        cz = res.z
        passHit = true
        hitAny = true
      }
    }
    if (roomBounds) {
      if (cx < roomBounds.minX) cx = roomBounds.minX
      if (cx > roomBounds.maxX) cx = roomBounds.maxX
      if (cz < roomBounds.minZ) cz = roomBounds.minZ
      if (cz > roomBounds.maxZ) cz = roomBounds.maxZ
    }
    if (!passHit) break
  }

  return { x: cx, z: cz, hit: hitAny }
}

/**
 * Ensures a room-entry spawn point never lands inside any furniture piece.
 */
export function resolveSafeSpawn(pos, colliders = [], roomBounds = null) {
  const startX = pos?.[0] || 0
  const startZ = pos?.[2] || 0
  const res = resolveAvatarCollisions(startX, startZ, colliders, roomBounds, AVATAR_RADIUS + 0.04)
  return [res.x, 0, res.z]
}

/**
 * Computes a collision-free stand point cleanly in FRONT of (or beside) a furniture
 * piece using its real half-depth + avatar radius, so reaching an almari/desk drawer
 * or standing up from a bed/chair NEVER places the human inside the furniture.
 */
export function getFrontStandPosition({
  position = [0, 0, 0],
  rotationY = 0,
  slug,
  scale = 1,
  extraClearance = 0.16,
  colliders = [],
  roomBounds = null,
}) {
  const { halfD } = getProductFootprint(slug, scale)
  const frontDist = halfD + AVATAR_RADIUS + extraClearance
  const fx = position[0] + Math.sin(rotationY) * frontDist
  const fz = position[2] + Math.cos(rotationY) * frontDist

  // Also test side options if straight front is blocked (e.g. desk facing chair!)
  const candidates = [
    [fx, fz],
    [position[0] + Math.sin(rotationY + Math.PI / 2) * (frontDist + 0.15), position[2] + Math.cos(rotationY + Math.PI / 2) * (frontDist + 0.15)],
    [position[0] + Math.sin(rotationY - Math.PI / 2) * (frontDist + 0.15), position[2] + Math.cos(rotationY - Math.PI / 2) * (frontDist + 0.15)],
  ]

  for (const [cx, cz] of candidates) {
    const insideBounds =
      !roomBounds ||
      (cx >= roomBounds.minX && cx <= roomBounds.maxX && cz >= roomBounds.minZ && cz <= roomBounds.maxZ)
    if (!insideBounds) continue
    const test = resolveAvatarCollisions(cx, cz, colliders, roomBounds, AVATAR_RADIUS)
    if (!test.hit) {
      return [cx, 0, cz]
    }
  }

  const fallback = resolveAvatarCollisions(fx, fz, colliders, roomBounds, AVATAR_RADIUS)
  return [fallback.x, 0, fallback.z]
}

/**
 * Clamps a moved furniture piece cleanly inside the room walls using its exact
 * rotated axis-aligned bounding extent so sofas/beds/almaris never poke through walls.
 */
export function clampFurniturePosition(x, z, slug, scale = 1, rotationY = 0, room = null) {
  if (!room) return [x, 0, z]
  const { halfW, halfD } = getProductFootprint(slug, scale)
  const cos = Math.abs(Math.cos(rotationY || 0))
  const sin = Math.abs(Math.sin(rotationY || 0))
  const extentX = cos * halfW + sin * halfD
  const extentZ = sin * halfW + cos * halfD
  const wallMargin = 0.2
  const minX = -room.width / 2 + wallMargin + extentX
  const maxX = room.width / 2 - wallMargin - extentX
  const minZ = -room.depth / 2 + wallMargin + extentZ
  const maxZ = room.depth / 2 - wallMargin - extentZ

  const clampedX = minX <= maxX ? Math.max(minX, Math.min(maxX, x)) : 0
  const clampedZ = minZ <= maxZ ? Math.max(minZ, Math.min(maxZ, z)) : 0
  return [Math.round(clampedX * 100) / 100, 0, Math.round(clampedZ * 100) / 100]
}
