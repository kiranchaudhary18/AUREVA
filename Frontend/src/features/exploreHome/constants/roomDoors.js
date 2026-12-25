import {
  getAvatarInteractionMeta,
  getOpenableMeta,
  getSlotKey,
} from './roomStarterFurniture.js'

const WALL_T = 0.14
const DOOR_W = 0.92
const DOOR_H = 2.08

/**
 * Pure geometry helper computing exact doorway portal transforms & stand-points
 * for a focused room. Shared by the hinged 3D door meshes, proximity detector,
 * and room-to-room spawn positioning so visuals and collision never drift.
 */
export function computeRoomDoorPortals(room) {
  if (!room || !Array.isArray(room.doorLinks) || room.doorLinks.length === 0) {
    return []
  }
  const { width, depth } = room
  const leftWallX = -width / 2 + WALL_T / 2
  const rightWallX = width / 2 - WALL_T / 2
  const backWallZ = -depth / 2 + WALL_T / 2

  return room.doorLinks.map((link) => {
    const safeShiftZ = Math.max(-depth / 2 + 0.78, Math.min(depth / 2 - 0.78, link.shift || 0))
    const safeShiftX = Math.max(
      -width / 2 + 0.85,
      Math.min(width / 2 - 0.85, -width * 0.22 + (link.shift || 0) * 0.6),
    )

    if (link.side === 'right') {
      const doorX = rightWallX - WALL_T / 2 - 0.02
      return {
        ...link,
        doorW: DOOR_W,
        doorH: DOOR_H,
        position: [doorX, DOOR_H / 2, safeShiftZ],
        rotationY: -Math.PI / 2,
        // Point where human stands inside the room facing the door
        standPoint: [doorX - 0.82, 0, safeShiftZ],
        // Facing angle looking toward the door (+X)
        facingDoorY: Math.PI / 2,
        // Facing angle when entering room FROM this door (looking inward -X)
        enterFacingY: -Math.PI / 2,
      }
    }

    if (link.side === 'back') {
      const doorZ = backWallZ + WALL_T / 2 + 0.02
      return {
        ...link,
        doorW: DOOR_W,
        doorH: DOOR_H,
        position: [safeShiftX, DOOR_H / 2, doorZ],
        rotationY: 0,
        standPoint: [safeShiftX, 0, doorZ + 0.82],
        facingDoorY: Math.PI,
        enterFacingY: 0,
      }
    }

    // Default: 'left' wall
    const doorX = leftWallX + WALL_T / 2 + 0.02
    return {
      ...link,
      doorW: DOOR_W,
      doorH: DOOR_H,
      position: [doorX, DOOR_H / 2, safeShiftZ],
      rotationY: Math.PI / 2,
      standPoint: [doorX + 0.82, 0, safeShiftZ],
      facingDoorY: -Math.PI / 2,
      enterFacingY: Math.PI / 2,
    }
  })
}

/**
 * Computes where the 3D human spawns when walking through a door from `fromRoomId`
 * into `targetRoom`, facing smoothly into the newly entered room.
 */
export function getSpawnPoseForRoomEntry(targetRoom, fromRoomId = null) {
  if (!targetRoom) {
    return { position: [0, 0, 0.8], facingY: Math.PI }
  }
  const portals = computeRoomDoorPortals(targetRoom)
  if (fromRoomId) {
    const matching = portals.find((p) => p.targetRoomId === fromRoomId)
    if (matching) {
      return {
        position: [...matching.standPoint],
        facingY: matching.enterFacingY,
      }
    }
  }
  return {
    position: [0, 0, Math.min(targetRoom.depth * 0.3, 1.05)],
    facingY: Math.PI,
  }
}

/**
 * Returns the closest interactive target (door or furniture slot) within reach
 * of the avatar's current local `[x, z]` position inside the active room.
 */
export function findNearestInteractable({
  avatarX,
  avatarZ,
  room,
  doorPortals = [],
  starterSlots = [],
  furnitureOverrides = {},
  openSlotKeys = {},
  activePose = 'stand',
  activeAvatarSlotKey = null,
}) {
  // If already lying down or sitting on a piece, prioritize the exit action
  if ((activePose === 'lie' || activePose === 'sit') && activeAvatarSlotKey) {
    const matched = starterSlots.find(
      (s) => getSlotKey(room?.roomId, s.slotId) === activeAvatarSlotKey,
    )
    if (matched) {
      const override = furnitureOverrides[activeAvatarSlotKey]
      const activeSlug = override?.slug || matched.defaultSlug
      const effPos = Array.isArray(override?.position) ? override.position : matched.position
      const effRot =
        typeof override?.rotationY === 'number' ? override.rotationY : matched.rotationY || 0
      const avMeta = getAvatarInteractionMeta(activeSlug)
      return {
        kind: 'furniture',
        id: activeAvatarSlotKey,
        slotKey: activeAvatarSlotKey,
        slot: { ...matched, position: effPos, rotationY: effRot },
        activeSlug,
        actionType: 'stand',
        label: avMeta?.stopLabel || 'Stand Up',
        subtitle: matched.label,
        distance: 0,
      }
    }
  }

  let best = null

  // 1. Check connecting room doors
  for (const portal of doorPortals) {
    const dist = Math.hypot(avatarX - portal.position[0], avatarZ - portal.position[2])
    if (dist <= 1.85 && (!best || dist < best.distance)) {
      best = {
        kind: 'door',
        id: `door::${portal.targetRoomId}`,
        portal,
        label: `Open Door → ${portal.targetRoomName}`,
        subtitle: 'Walk into connected room',
        distance: dist,
      }
    }
  }

  // 2. Check furniture slots (bed, sofa/chair, openable almari/drawer, or customize)
  for (const slot of starterSlots) {
    const slotKey = getSlotKey(room?.roomId, slot.slotId)
    const override = furnitureOverrides[slotKey]
    const effPos = Array.isArray(override?.position) ? override.position : slot.position
    const effRot =
      typeof override?.rotationY === 'number' ? override.rotationY : slot.rotationY || 0
    const effSlot = { ...slot, position: effPos, rotationY: effRot }
    const [fx, , fz] = effPos || [0, 0, 0]
    const dist = Math.hypot(avatarX - fx, avatarZ - fz)
    const activeSlug = override?.slug || slot.defaultSlug
    const openMeta = getOpenableMeta(activeSlug)
    const avMeta = getAvatarInteractionMeta(activeSlug)

    const reach =
      avMeta?.pose === 'lie'
        ? 2.15
        : openMeta || avMeta?.pose === 'sit'
          ? 1.75
          : 1.45

    if (dist > reach) continue
    if (best && dist >= best.distance - 0.1) continue

    const isSlotOpen = Boolean(openSlotKeys[slotKey])
    if (openMeta) {
      best = {
        kind: 'furniture',
        id: slotKey,
        slotKey,
        slot: effSlot,
        activeSlug,
        actionType: 'toggle-open',
        label: isSlotOpen ? openMeta.closeLabel : openMeta.actionLabel,
        subtitle: slot.label,
        distance: dist,
      }
    } else if (avMeta) {
      best = {
        kind: 'furniture',
        id: slotKey,
        slotKey,
        slot: effSlot,
        activeSlug,
        actionType: avMeta.pose,
        label: avMeta.actionLabel,
        subtitle: slot.label,
        distance: dist,
      }
    } else {
      best = {
        kind: 'furniture',
        id: slotKey,
        slotKey,
        slot: effSlot,
        activeSlug,
        actionType: 'customize',
        label: `Inspect ${slot.label}`,
        subtitle: 'Swap piece, move or change colour',
        distance: dist,
      }
    }
  }

  return best
}
