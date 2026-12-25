import fs from 'fs'
import { describe, expect, it } from 'vitest'
import { EXPERIENCE_IDS } from '../../Frontend/src/features/exploreHome/constants/experienceConfig.js'
import { buildUnfurnishedHomeSceneSpec } from '../../Frontend/src/features/exploreHome/constants/homeEnvironmentConfig.js'
import { HOME_TYPES } from '../../Frontend/src/features/exploreHome/constants/homeLayouts.js'

describe('AUREVA Virtual Home Visit – Step 4 Unfurnished 3D Home Environment', () => {
  it('generates distinct non-empty room sets with stable unique IDs for all 5 Complete Home types', () => {
    const counts = {}
    for (const type of [HOME_TYPES.BHK_1, HOME_TYPES.BHK_2, HOME_TYPES.BHK_3, HOME_TYPES.BHK_4, HOME_TYPES.VILLA]) {
      const spec = buildUnfurnishedHomeSceneSpec({
        experienceType: EXPERIENCE_IDS.COMPLETE_HOME,
        homeType: type,
      })
      expect(spec.mode).toBe('complete-home')
      expect(spec.homeType).toBe(type)
      const ids = spec.rooms.map((r) => r.roomId)
      expect(new Set(ids).size).toBe(ids.length)
      expect(spec.cameras.exterior).toBeTruthy()
      expect(spec.cameras.entrance).toBeTruthy()
      expect(spec.cameras.overview).toBeTruthy()
      counts[type] = spec.rooms.length
    }
    expect(counts[HOME_TYPES.BHK_1]).toBeLessThan(counts[HOME_TYPES.BHK_2])
    expect(counts[HOME_TYPES.BHK_2]).toBeLessThan(counts[HOME_TYPES.BHK_3])
    expect(counts[HOME_TYPES.BHK_3]).toBeLessThan(counts[HOME_TYPES.BHK_4])
  })

  it('appends user-added optional rooms cleanly without overlapping or duplicate roomIds', () => {
    const spec = buildUnfurnishedHomeSceneSpec({
      experienceType: EXPERIENCE_IDS.COMPLETE_HOME,
      homeType: HOME_TYPES.BHK_3,
      optionalRooms: [
        { roomId: 'opt-home-office', roomName: 'Home Office', roomType: 'workspace' },
        { roomId: 'opt-custom-puja', roomName: 'Puja Room', roomType: 'other-space' },
      ],
    })
    const ids = spec.rooms.map((r) => r.roomId)
    expect(ids).toContain('opt-home-office')
    expect(ids).toContain('opt-custom-puja')
    expect(new Set(ids).size).toBe(ids.length)

    // Ensure optional extension rooms NEVER overlap any main or sibling room
    // and never sit out in front of the main entrance (+Z pathway).
    const allRooms = spec.rooms
    for (let i = 0; i < allRooms.length; i += 1) {
      for (let j = i + 1; j < allRooms.length; j += 1) {
        const a = allRooms[i]
        const b = allRooms[j]
        const overlaps =
          Math.abs(a.x - b.x) < (a.width + b.width) / 2 - 0.05 &&
          Math.abs(a.z - b.z) < (a.depth + b.depth) / 2 - 0.05
        expect(overlaps, `Room ${a.roomId} overlaps ${b.roomId}`).toBe(false)
      }
    }
    const living = spec.rooms.find((r) => r.hasMainEntrance)
    expect(living).toBeTruthy()
    for (const ext of spec.rooms.filter((r) => r.isOptionalExtension)) {
      expect(ext.z - ext.depth / 2).toBeLessThanOrEqual(living.z + living.depth / 2)
    }
  })

  it('builds single-room scenes for all 5 individual space selections honoring custom dimensions', () => {
    for (const exp of [
      EXPERIENCE_IDS.HOME_OFFICE,
      EXPERIENCE_IDS.LIVING_ROOM,
      EXPERIENCE_IDS.BEDROOM,
      EXPERIENCE_IDS.DINING_ROOM,
      EXPERIENCE_IDS.OTHER_SPACE,
    ]) {
      const spec = buildUnfurnishedHomeSceneSpec({
        experienceType: exp,
        customSpaceName: exp === EXPERIENCE_IDS.OTHER_SPACE ? 'Study Room' : '',
        spaceVariant: exp === EXPERIENCE_IDS.HOME_OFFICE ? 'spacious-office' : null,
        roomDimensions:
          exp === EXPERIENCE_IDS.OTHER_SPACE
            ? { length: '14', width: '12', height: '10', unit: 'ft' }
            : {},
      })
      expect(spec.mode).toBe('single-room')
      expect(spec.rooms).toHaveLength(1)
      if (exp === EXPERIENCE_IDS.OTHER_SPACE) {
        expect(spec.rooms[0].roomName).toBe('Study Room')
        expect(spec.rooms[0].width).toBeCloseTo(12 * 0.3048, 1)
      }
      if (exp === EXPERIENCE_IDS.HOME_OFFICE) {
        expect(spec.rooms[0].width).toBeGreaterThan(5)
      }
    }
  })

  it('keeps Step 4 environment shell free of premature character, doorbell, phone or AI dialogue UI', () => {
    const viewSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/environment/UnfurnishedEnvironmentView.jsx',
      'utf8',
    )
    const shellSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/environment/UnfurnishedRoomShell.jsx',
      'utf8',
    )
    for (const src of [viewSrc, shellSrc]) {
      const codeOnly = src.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '')
      expect(codeOnly).not.toMatch(/Arjun|CharacterModel|Doorbell|PhoneCall|ConsultationPanel/i)
    }
  })
})
