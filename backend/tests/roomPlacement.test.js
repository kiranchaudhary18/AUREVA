import fs from 'fs'
import { describe, expect, it } from 'vitest'
import { FURNITURE_ASSETS } from '../../Frontend/src/features/exploreHome/constants/furnitureAssets.js'
import {
  clampToRoomBounds,
  getOrientedHalfExtents,
  getReplacementAlternatives,
  getRoomBounds,
  sanitizeArrangementData,
  validatePlacement,
} from '../../Frontend/src/features/exploreHome/constants/placementConfig.js'

describe('AUREVA Virtual Home Visit – Step 13 Interactive 3D Placement', () => {
  it('clamps furniture cleanly inside room boundaries accounting for rotation', () => {
    const bounds = getRoomBounds('living-room')
    const clamped = clampToRoomBounds([-99, -2, 99], 2.72, 0.94, 0, 'living-room')
    const { hx, hz } = getOrientedHalfExtents(2.72, 0.94, 0)

    expect(clamped[0]).toBeGreaterThanOrEqual(bounds.minX + hx - 0.001)
    expect(clamped[2]).toBeLessThanOrEqual(bounds.maxZ - hz + 0.001)
    expect(clamped[1]).toBe(0) // Never below floor level
  })

  it('detects wall boundary violations, doorway blocks, and furniture overlaps', () => {
    const sofa = FURNITURE_ASSETS.find((a) => a.furnitureId === 'living-sofa-01')
    const table = FURNITURE_ASSETS.find((a) => a.furnitureId === 'living-coffee-table-01')

    // Valid default sofa position
    expect(validatePlacement(sofa, [table], 'living-room').valid).toBe(true)

    // Overlapping table
    const onTable = validatePlacement(
      { ...sofa, position: [...table.position] },
      [table],
      'living-room',
    )
    expect(onTable.valid).toBe(false)
    expect(onTable.reason).toMatch(/overlaps/i)

    // Blocking doorway between living room & dining room
    const inDoorway = validatePlacement(
      { ...table, position: [-0.3, 0.03, 2.75] },
      [],
      'living-room',
    )
    expect(inDoorway.valid).toBe(false)
    expect(inDoorway.reason).toMatch(/doorway|wall/i)

    // Outside wall boundary
    const outOfRoom = validatePlacement(
      { ...table, position: [-10, 0.03, 2.0] },
      [],
      'living-room',
    )
    expect(outOfRoom.valid).toBe(false)
  })

  it('returns real alternative AUREVA pieces for safe replacement preview', () => {
    const vera = FURNITURE_ASSETS.find((a) => a.furnitureId === 'dining-chair-01')
    const alts = getReplacementAlternatives(vera)
    expect(alts.length).toBeGreaterThanOrEqual(1)
    expect(alts.every((a) => a.productSlug && a.productSlug !== vera.productSlug)).toBe(true)
  })

  it('sanitizes malformed saved arrangement storage cleanly', () => {
    expect(sanitizeArrangementData('corrupt')).toEqual({
      overrides: {},
      removedIds: [],
    })
    const clean = sanitizeArrangementData({
      overrides: {
        'living-sofa-01': {
          productSlug: 'arlo-lounge-sofa',
          roomId: 'living-room',
          position: [-3.2, -1, 1.5],
          rotationY: 0.26,
          status: 'confirmed',
        },
      },
      removedIds: ['living-side-table-01', 'living-side-table-01'],
    })
    expect(clean.overrides['living-sofa-01'].position[1]).toBe(0)
    expect(clean.removedIds).toEqual(['living-side-table-01'])

    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    expect(navSrc).not.toContain('/explore-home')
  })
})
