import { EXPERIENCE_IDS } from './experienceConfig.js'
import {
  buildRequiredRoomsForLayout,
  getIndividualSpaceConfig,
  mergeUniqueRooms,
} from './homeConfigurationConfig.js'
import { getHomeLayoutById, getHomeLayoutByType, HOME_TYPES } from './homeLayouts.js'

/**
 * Pure 3D environment metadata builder for AUREVA Virtual Home Visit — Step 4.
 * Converts the exact Step 3 configuration (Complete Home BHK/Villa + optional rooms,
 * OR individual space selection + variant + dimensions) into non-overlapping
 * world-space room boxes, stable roomIds, camera framing presets, and minimal
 * built-in fixture flags.
 *
 * NOTE: Coordinates are in illustrative scene meters (~1 unit = 1m).
 */

const VARIANT_DIMENSIONS_M = Object.freeze({
  'compact-office': { width: 3.6, depth: 3.2, height: 2.9 },
  'standard-office': { width: 4.6, depth: 4.0, height: 3.0 },
  'spacious-office': { width: 5.8, depth: 4.8, height: 3.2 },
  'compact-living': { width: 4.8, depth: 4.2, height: 3.0 },
  'standard-living': { width: 6.2, depth: 5.0, height: 3.15 },
  'spacious-living': { width: 7.8, depth: 6.0, height: 3.3 },
  'master-bedroom': { width: 5.2, depth: 4.6, height: 3.0 },
  'guest-bedroom': { width: 4.4, depth: 3.8, height: 2.95 },
  'childrens-bedroom': { width: 4.2, depth: 3.6, height: 2.95 },
  'dining-2-4': { width: 4.0, depth: 3.6, height: 3.0 },
  'dining-4-6': { width: 5.2, depth: 4.2, height: 3.05 },
  'dining-6-8': { width: 6.4, depth: 4.8, height: 3.2 },
  'small-space': { width: 3.6, depth: 3.2, height: 2.9 },
  'medium-space': { width: 4.8, depth: 4.2, height: 3.0 },
  'large-space': { width: 6.2, depth: 5.0, height: 3.2 },
})

const ROOM_FLOOR_COLORS = Object.freeze({
  'living-room': '#D7C4AC', // Warm natural oak
  bedroom: '#D2BC9E', // Soft honey oak
  'dining-room': '#CBB599', // Warm walnut-oak
  workspace: '#C9B49A', // Smoked oak
  study: '#C9B49A',
  kitchen: '#D9D3CA', // Matte warm stone tile
  bathroom: '#CFD1CD', // Honed muted limestone
  'other-space': '#D4C2AB',
})

const ROOM_WALL_COLORS = Object.freeze({
  kitchen: '#EFECE6',
  bathroom: '#E8E9E6',
  default: '#F3EFE8', // Warm off-white plaster
})

export function getRoomFloorColor(roomType) {
  return ROOM_FLOOR_COLORS[roomType] || ROOM_FLOOR_COLORS['other-space']
}

export function getRoomWallColor(roomType) {
  return ROOM_WALL_COLORS[roomType] || ROOM_WALL_COLORS.default
}

export function computeEnvironmentRoomCamera(room) {
  const cx = Number(room.x || 0)
  const cz = Number(room.z || 0)
  const d = Number(room.depth || 4.0)
  const w = Number(room.width || 4.5)

  // Real human eye-level camera INSIDE the room (standing near front doorway looking inward)
  return {
    position: [cx + w * 0.14, 1.58, cz + d * 0.42],
    target: [cx - w * 0.04, 1.12, cz - d * 0.34],
  }
}

function resolveDimensionMeters(dimVal, unit = 'ft', fallbackM = 4.5) {
  const num = Number(dimVal)
  if (!Number.isFinite(num) || num <= 0) return fallbackM
  const meters = unit === 'm' ? num : num * 0.3048
  return Math.max(2.6, Math.min(12.0, Math.round(meters * 100) / 100))
}

function mapLayoutCategoryToType(cat) {
  switch (cat) {
    case 'living':
    case 'lounge':
      return 'living-room'
    case 'bedroom':
      return 'bedroom'
    case 'dining':
      return 'dining-room'
    case 'workspace':
      return 'workspace'
    case 'kitchen':
      return 'kitchen'
    case 'bathroom':
      return 'bathroom'
    default:
      return 'other-space'
  }
}

/**
 * Converts a Complete Home 2D floor plan (0..100 x 0..68) + optional Step 3 rooms
 * into cleanly spaced, non-overlapping 3D room volumes in meters.
 */
function buildCompleteHomeRooms(layout, optionalRooms = []) {
  const scaleX = layout.homeType === HOME_TYPES.VILLA ? 0.22 : layout.homeType === HOME_TYPES.BHK_4 ? 0.2 : 0.175
  const scaleZ = layout.homeType === HOME_TYPES.VILLA ? 0.21 : layout.homeType === HOME_TYPES.BHK_4 ? 0.19 : 0.17
  const height = layout.homeType === HOME_TYPES.VILLA ? 3.35 : 3.05

  const baseRooms = (layout.rooms || []).map((r) => {
    const width = r.w * scaleX
    const depth = r.h * scaleZ
    const cx = (r.x + r.w / 2 - 50) * scaleX
    const cz = (r.y + r.h / 2 - 34) * scaleZ
    const roomType = mapLayoutCategoryToType(r.category)
    return {
      roomId: r.id,
      roomName: r.name,
      roomType,
      required: true,
      x: Math.round(cx * 100) / 100,
      z: Math.round(cz * 100) / 100,
      width: Math.round(width * 100) / 100,
      depth: Math.round(depth * 100) / 100,
      height,
      floorColor: getRoomFloorColor(roomType),
      wallColor: getRoomWallColor(roomType),
      hasWindow: roomType !== 'bathroom',
      hasDoor: true,
      hasMainEntrance: false,
      hasKitchenCounter: roomType === 'kitchen',
      hasBathFixtures: roomType === 'bathroom',
      connections: r.connections || [],
    }
  })

  // Mark the primary Living Room as having the REAL main house entrance at front (+Z)
  const mainLiving =
    baseRooms.find((r) => r.roomType === 'living-room') || baseRooms[0] || null
  if (mainLiving) {
    mainLiving.hasMainEntrance = true
    mainLiving.zoneLabel = 'Entry & Living Zone'
  }
  for (const r of baseRooms) {
    if (!r.zoneLabel) {
      if (r.roomType === 'bedroom') r.zoneLabel = 'Private Zone'
      else if (r.roomType === 'bathroom') r.zoneLabel = 'Attached Bath'
      else if (r.roomType === 'kitchen') r.zoneLabel = 'Kitchen & Utility'
      else if (r.roomType === 'dining-room') r.zoneLabel = 'Social Dining'
      else r.zoneLabel = 'Study / Work Zone'
    }
  }

  // Real-world smart placement for user-added optional rooms:
  // NEVER block the front main entrance pathway (+Z in front of Living Room)!
  // - Dining Area / Additional Living -> adjacent right/rear of Living Room
  // - Guest Room -> accessible front-side wing
  // - Home Office / Study -> quiet rear-side wing away from entry noise
  // - Other custom rooms (e.g. Puja / Utility / Balcony) -> clean side courtyard wing
  const requiredIds = new Set(baseRooms.map((r) => r.roomId))
  const extraList = (Array.isArray(optionalRooms) ? optionalRooms : []).filter(
    (opt) => opt?.roomId && !requiredIds.has(opt.roomId),
  )

  if (extraList.length > 0) {
    const minX = Math.min(...baseRooms.map((r) => r.x - r.width / 2))
    const maxX = Math.max(...baseRooms.map((r) => r.x + r.width / 2))
    const minZ = Math.min(...baseRooms.map((r) => r.z - r.depth / 2))
    const maxZ = Math.max(...baseRooms.map((r) => r.z + r.depth / 2))
    const livingCenterZ = mainLiving ? mainLiving.z : (minZ + maxZ) / 2
    const kitchenRoom = baseRooms.find((r) => r.roomType === 'kitchen')

    const placed = [...baseRooms]
    const overlapsAny = (cx, cz, w, d) => {
      const pad = 0.25
      return placed.some(
        (r) =>
          Math.abs(cx - r.x) < (w + r.width) / 2 + pad &&
          Math.abs(cz - r.z) < (d + r.depth) / 2 + pad,
      )
    }

    for (const opt of extraList) {
      const roomType = opt.roomType || 'other-space'
      const nameLower = String(opt.roomName || '').toLowerCase()
      const rw = 3.8
      const rd = 3.4

      // Candidate anchors chosen by real architectural adjacency rules
      let candidates = []
      if (roomType === 'dining-room' || nameLower.includes('dining')) {
        const anchorZ = kitchenRoom ? kitchenRoom.z : livingCenterZ
        candidates = [
          [maxX + rw / 2 + 0.35, anchorZ],
          [minX - rw / 2 - 0.35, livingCenterZ],
          [maxX + rw / 2 + 0.35, livingCenterZ],
        ]
      } else if (roomType === 'workspace' || roomType === 'study' || /office|study/.test(nameLower)) {
        // Quiet rear wing away from entry
        candidates = [
          [minX - rw / 2 - 0.35, minZ + rd / 2],
          [maxX + rw / 2 + 0.35, minZ + rd / 2],
          [0, minZ - rd / 2 - 0.35],
        ]
      } else if (nameLower.includes('guest') || roomType === 'bedroom') {
        // Accessible guest wing on left/right side
        candidates = [
          [minX - rw / 2 - 0.35, livingCenterZ],
          [maxX + rw / 2 + 0.35, livingCenterZ],
          [minX - rw / 2 - 0.35, minZ + rd / 2],
        ]
      } else if (nameLower.includes('puja') || nameLower.includes('pooja') || nameLower.includes('mandir')) {
        // Quiet north-east corner (traditional Vastu preference)
        candidates = [
          [maxX + rw / 2 + 0.35, minZ + rd / 2],
          [maxX - rw / 2, minZ - rd / 2 - 0.35],
        ]
      } else {
        // Additional living / balcony / custom room on side wings, never blocking entrance
        candidates = [
          [maxX + rw / 2 + 0.35, livingCenterZ],
          [minX - rw / 2 - 0.35, livingCenterZ],
          [maxX + rw / 2 + 0.35, minZ + rd / 2],
          [minX - rw / 2 - 0.35, minZ + rd / 2],
        ]
      }

      // Fallback grid along rear/right flanks so even 5+ optional rooms never collide
      for (let i = 0; i < 6; i += 1) {
        candidates.push([maxX + rw / 2 + 0.35, minZ + rd / 2 + i * (rd + 0.45)])
        candidates.push([minX - rw / 2 - 0.35, minZ + rd / 2 + i * (rd + 0.45)])
        candidates.push([(i - 2) * (rw + 0.45), minZ - rd / 2 - 0.35])
      }

      const chosen = candidates.find(([cx, cz]) => !overlapsAny(cx, cz, rw, rd)) || [
        maxX + rw / 2 + 0.5,
        livingCenterZ,
      ]

      const newRoom = {
        roomId: opt.roomId,
        roomName: opt.roomName,
        roomType,
        required: false,
        isOptionalExtension: true,
        zoneLabel:
          roomType === 'workspace' || roomType === 'study'
            ? 'Quiet Work Wing'
            : nameLower.includes('guest')
              ? 'Guest Wing'
              : nameLower.includes('puja') || nameLower.includes('pooja')
                ? 'North-East Corner'
                : 'Added Wing',
        x: Math.round(chosen[0] * 100) / 100,
        z: Math.round(chosen[1] * 100) / 100,
        width: rw,
        depth: rd,
        height: 2.95,
        floorColor: getRoomFloorColor(roomType),
        wallColor: getRoomWallColor(roomType),
        hasWindow: true,
        hasDoor: true,
        hasMainEntrance: false,
        hasKitchenCounter: false,
        hasBathFixtures: false,
        connections: [mainLiving?.roomId || baseRooms[0]?.roomId].filter(Boolean),
      }
      baseRooms.push(newRoom)
      placed.push(newRoom)
    }
  }

  // Compute clickable interior doorway portals linking every room to its connected neighbors
  const byId = new Map(baseRooms.map((r) => [r.roomId, r]))
  const withDoors = baseRooms.map((room) => {
    const connIds = Array.from(new Set(room.connections || [])).filter(
      (cid) => cid !== room.roomId && byId.has(cid),
    )
    const wallSlots = { left: 0, right: 0, back: 0 }
    const doorLinks = connIds.slice(0, 4).map((targetId) => {
      const target = byId.get(targetId)
      const dx = target.x - room.x
      const dz = target.z - room.z
      let side = 'back'
      if (Math.abs(dx) >= Math.abs(dz)) {
        side = dx < 0 ? 'left' : 'right'
      } else {
        side = dz < 0 ? 'back' : 'right'
      }
      const offsetIdx = wallSlots[side]++
      const shift = offsetIdx === 0 ? 0 : offsetIdx % 2 === 1 ? -1.15 : 1.15
      return {
        targetRoomId: target.roomId,
        targetRoomName: target.roomName,
        side,
        shift,
      }
    })
    return {
      ...room,
      doorLinks,
      camera: computeEnvironmentRoomCamera(room),
    }
  })

  return withDoors
}

export function buildUnfurnishedHomeSceneSpec({
  experienceType = EXPERIENCE_IDS.COMPLETE_HOME,
  homeType = HOME_TYPES.BHK_2,
  layoutId = null,
  optionalRooms = [],
  spaceVariant = null,
  customSpaceName = '',
  roomDimensions = {},
} = {}) {
  const isComplete = experienceType === EXPERIENCE_IDS.COMPLETE_HOME || !experienceType

  if (isComplete) {
    const layout =
      getHomeLayoutById(layoutId) ||
      getHomeLayoutByType(homeType) ||
      getHomeLayoutByType(HOME_TYPES.BHK_2)
    const rooms = buildCompleteHomeRooms(layout, optionalRooms)
    const minX = Math.min(...rooms.map((r) => r.x - r.width / 2))
    const maxX = Math.max(...rooms.map((r) => r.x + r.width / 2))
    const minZ = Math.min(...rooms.map((r) => r.z - r.depth / 2))
    const maxZ = Math.max(...rooms.map((r) => r.z + r.depth / 2))
    const span = Math.max(maxX - minX, maxZ - minZ)
    const centerX = (minX + maxX) / 2
    const centerZ = (minZ + maxZ) / 2

    const mainLiving =
      rooms.find((r) => r.hasMainEntrance) ||
      rooms.find((r) => r.roomType === 'living-room') ||
      rooms[0]
    const entryX = mainLiving ? mainLiving.x : centerX
    const entryFrontZ = mainLiving ? mainLiving.z + mainLiving.depth / 2 : maxZ

    return {
      mode: 'complete-home',
      experienceType: EXPERIENCE_IDS.COMPLETE_HOME,
      homeType: layout.homeType,
      title: `${layout.title} Residence`,
      subtitle: `${rooms.length} Configured Spaces • Interactive Furnished Home`,
      rooms,
      entranceAnchor: { x: entryX, z: entryFrontZ, roomId: mainLiving?.roomId || null },
      roomListForRecord: mergeUniqueRooms(
        buildRequiredRoomsForLayout(layout),
        optionalRooms,
      ),
      bounds: { minX, maxX, minZ, maxZ, width: maxX - minX, depth: maxZ - minZ, centerX, centerZ },
      cameras: {
        overview: {
          position: [centerX + span * 0.65, Math.max(9.5, span * 0.68), centerZ + span * 0.92],
          target: [centerX, 0.8, centerZ],
        },
        exterior: {
          position: [entryX + span * 0.55, Math.max(6.2, span * 0.36), entryFrontZ + span * 0.95],
          target: [entryX, 1.8, entryFrontZ - 1.5],
        },
        entrance: {
          // Human eye-level directly in front of the Living Room MAIN ENTRANCE door!
          position: [entryX, 1.65, entryFrontZ + 4.3],
          target: [entryX, 1.35, entryFrontZ - 1.4],
        },
      },
    }
  }

  // Individual single-room environment (Office / Living / Bedroom / Dining / Other Space)
  const spaceCfg = getIndividualSpaceConfig(experienceType)
  const presetDim = VARIANT_DIMENSIONS_M[spaceVariant] || { width: 4.8, depth: 4.2, height: 3.0 }
  const unit = roomDimensions?.unit || 'ft'
  const width = roomDimensions?.width
    ? resolveDimensionMeters(roomDimensions.width, unit, presetDim.width)
    : presetDim.width
  const depth = roomDimensions?.length
    ? resolveDimensionMeters(roomDimensions.length, unit, presetDim.depth)
    : presetDim.depth
  const height = roomDimensions?.height
    ? resolveDimensionMeters(roomDimensions.height, unit, presetDim.height)
    : presetDim.height

  const roomName =
    experienceType === EXPERIENCE_IDS.OTHER_SPACE && customSpaceName.trim()
      ? customSpaceName.trim()
      : spaceCfg?.defaultRoomName || 'Custom Space'
  const roomType = spaceCfg?.roomType || 'other-space'

  const singleRoom = {
    roomId: experienceType,
    roomName,
    roomType,
    required: true,
    x: 0,
    z: 0,
    width,
    depth,
    height,
    floorColor: getRoomFloorColor(roomType),
    wallColor: getRoomWallColor(roomType),
    hasWindow: true,
    hasDoor: true,
    hasMainEntrance: true,
    doorLinks: [],
    hasKitchenCounter: false,
    hasBathFixtures: false,
    connections: [],
  }
  singleRoom.camera = computeEnvironmentRoomCamera(singleRoom)

  const span = Math.max(width, depth)
  return {
    mode: 'single-room',
    experienceType,
    homeType: null,
    title: roomName,
    subtitle: `${width.toFixed(1)}m × ${depth.toFixed(1)}m • Open Unfurnished Space`,
    rooms: [singleRoom],
    roomListForRecord: [
      { roomId: singleRoom.roomId, roomName, roomType, required: true },
    ],
    bounds: {
      minX: -width / 2,
      maxX: width / 2,
      minZ: -depth / 2,
      maxZ: depth / 2,
      width,
      depth,
      centerX: 0,
      centerZ: 0,
    },
    cameras: {
      overview: {
        position: [width * 0.85, Math.max(3.8, height + 1.4), depth * 1.15 + span * 0.3],
        target: [0, 0.9, 0],
      },
      entrance: {
        position: [0.6, 1.85, depth * 0.95 + 2.2],
        target: [0, 1.15, -depth * 0.3],
      },
    },
  }
}
