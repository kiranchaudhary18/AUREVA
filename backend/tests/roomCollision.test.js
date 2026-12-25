import { describe, expect, it } from 'vitest'
import {
  AVATAR_RADIUS,
  buildRoomColliders,
  clampFurniturePosition,
  getFrontStandPosition,
  getProductFootprint,
  resolveAvatarCollisions,
  resolveCircleOBB,
  resolveSafeSpawn,
} from '../../Frontend/src/features/exploreHome/constants/roomCollision.js'
import { getStarterFurnitureForRoom } from '../../Frontend/src/features/exploreHome/constants/roomStarterFurniture.js'

describe('Explore Home – Solid Furniture & Obstacle Collision', () => {
  it('blocks and pushes the human cleanly outside atlas-office-desk when walking into it', () => {
    const desk = { id: 'desk', x: 0, z: -1.0, halfW: 0.88, halfD: 0.37, rotationY: 0 }
    // Attempting to walk straight into the center of the desk
    const res = resolveCircleOBB(0, -0.9, AVATAR_RADIUS, desk)
    expect(res.hit).toBe(true)
    // Should be pushed cleanly in front of desk (+Z side) beyond halfD + radius
    expect(res.z).toBeGreaterThanOrEqual(desk.z + desk.halfD + AVATAR_RADIUS - 0.001)
  })

  it('handles rotated furniture colliders accurately (camden-wardrobe at -Math.PI/2)', () => {
    const { halfW, halfD } = getProductFootprint('camden-wardrobe', 0.85)
    const wardrobe = { id: 'wardrobe', x: 1.4, z: 0.4, halfW, halfD, rotationY: -Math.PI / 2 }
    // Point inside rotated wardrobe (shallow side is along X after -90deg rotation)
    const res = resolveCircleOBB(1.32, 0.4, AVATAR_RADIUS, wardrobe)
    expect(res.hit).toBe(true)
    expect(res.x).toBeLessThanOrEqual(wardrobe.x - halfD - AVATAR_RADIUS + 0.001)
  })

  it('returns collision-free stand position outside furniture for opening drawers & standing up', () => {
    const room = {
      roomId: 'workspace-1',
      roomType: 'workspace',
      width: 4.2,
      depth: 3.8,
      hasKitchenCounter: false,
      hasBathFixtures: false,
    }
    const slots = getStarterFurnitureForRoom(room)
    const colliders = buildRoomColliders({ room, starterSlots: slots, showFurniture: true })
    const bounds = { minX: -1.68, maxX: 1.68, minZ: -1.48, maxZ: 1.48 }
    const deskSlot = slots.find((s) => s.slotId === 'desk')
    const standPos = getFrontStandPosition({
      position: deskSlot.position,
      rotationY: deskSlot.rotationY,
      slug: deskSlot.defaultSlug,
      scale: deskSlot.scale,
      extraClearance: 0.2,
      colliders,
      roomBounds: bounds,
    })
    const check = resolveAvatarCollisions(standPos[0], standPos[2], colliders, bounds, AVATAR_RADIUS)
    expect(check.hit).toBe(false)
  })

  it('pushes an obstructed spawn point cleanly onto free floor space', () => {
    const room = {
      roomId: 'kitchen-1',
      roomType: 'kitchen',
      width: 4.0,
      depth: 3.5,
      hasKitchenCounter: true,
      hasBathFixtures: false,
    }
    const colliders = buildRoomColliders({ room, starterSlots: [], showFurniture: true })
    const bounds = { minX: -1.58, maxX: 1.58, minZ: -1.33, maxZ: 1.33 }
    const safe = resolveSafeSpawn([0, 0, -1.2], colliders, bounds)
    const check = resolveAvatarCollisions(safe[0], safe[2], colliders, bounds, AVATAR_RADIUS)
    expect(check.hit).toBe(false)
  })

  it('tracks moved furniture overrides inside buildRoomColliders', () => {
    const room = { roomId: 'living-1', roomType: 'living-room', width: 5, depth: 4.5 }
    const slots = [{ slotId: 'coffee-table', defaultSlug: 'nordic-oak-coffee-table', position: [0, 0, 0], rotationY: 0, scale: 1 }]
    const colliders = buildRoomColliders({
      room,
      starterSlots: slots,
      furnitureOverrides: {
        'living-1::coffee-table': { position: [1.1, 0, 0.8], rotationY: Math.PI / 2 },
      },
      showFurniture: true,
    })
    expect(colliders[0].x).toBe(1.1)
    expect(colliders[0].z).toBe(0.8)
    expect(colliders[0].rotationY).toBe(Math.PI / 2)
  })

  it('clamps rotated moved furniture strictly inside room walls', () => {
    const room = { width: 4.2, depth: 3.8 }
    const [cx, , cz] = clampFurniturePosition(5, -5, 'arlo-lounge-sofa', 1, Math.PI / 2, room)
    expect(cx).toBeLessThanOrEqual(room.width / 2 - 0.2 - 0.45 + 0.01)
    expect(cz).toBeGreaterThanOrEqual(-room.depth / 2 + 0.2 + 1.23 - 0.01)
  })
})
