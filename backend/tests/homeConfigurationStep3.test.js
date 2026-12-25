import fs from 'fs'
import { describe, expect, it } from 'vitest'
import { EXPERIENCE_IDS } from '../../Frontend/src/features/exploreHome/constants/experienceConfig.js'
import {
  buildCustomOptionalRoom,
  buildHomeConfigurationRecord,
  buildRequiredRoomsForLayout,
  getIndividualSpaceConfig,
  isIndividualSpaceExperience,
  mergeUniqueRooms,
  sanitizeOptionalRooms,
  sanitizeRoomDimensions,
} from '../../Frontend/src/features/exploreHome/constants/homeConfigurationConfig.js'
import { getHomeLayoutByType, HOME_TYPES } from '../../Frontend/src/features/exploreHome/constants/homeLayouts.js'

describe('AUREVA Virtual Home Visit – Step 3 Home & Space Configuration', () => {
  it('builds unique locked required rooms for all 5 Complete Home templates (1BHK–Villa)', () => {
    for (const type of [HOME_TYPES.BHK_1, HOME_TYPES.BHK_2, HOME_TYPES.BHK_3, HOME_TYPES.BHK_4, HOME_TYPES.VILLA]) {
      const layout = getHomeLayoutByType(type)
      const rooms = buildRequiredRoomsForLayout(layout)
      expect(rooms.length).toBeGreaterThan(0)
      expect(rooms.every((r) => r.required === true)).toBe(true)
      const ids = rooms.map((r) => r.roomId)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('prevents duplicate room IDs when merging required and optional/custom rooms', () => {
    const required = buildRequiredRoomsForLayout(getHomeLayoutByType(HOME_TYPES.BHK_3))
    const custom = buildCustomOptionalRoom('Puja Room')
    expect(custom?.roomId).toBe('opt-custom-puja-room')
    expect(buildCustomOptionalRoom('x')).toBeNull()

    const optSanitized = sanitizeOptionalRooms([
      { roomId: 'opt-home-office', roomName: 'Home Office', roomType: 'workspace' },
      { roomId: 'opt-home-office', roomName: 'Home Office Duplicate', roomType: 'workspace' },
      custom,
    ])
    expect(optSanitized).toHaveLength(2)

    const merged = mergeUniqueRooms(required, optSanitized)
    const ids = merged.map((r) => r.roomId)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('provides tailored individual space configs for all 5 non-Complete-Home experiences', () => {
    for (const exp of [
      EXPERIENCE_IDS.HOME_OFFICE,
      EXPERIENCE_IDS.LIVING_ROOM,
      EXPERIENCE_IDS.BEDROOM,
      EXPERIENCE_IDS.DINING_ROOM,
      EXPERIENCE_IDS.OTHER_SPACE,
    ]) {
      expect(isIndividualSpaceExperience(exp)).toBe(true)
      const cfg = getIndividualSpaceConfig(exp)
      expect(cfg.options).toHaveLength(3)
    }
    expect(isIndividualSpaceExperience(EXPERIENCE_IDS.COMPLETE_HOME)).toBe(false)

    const spaceSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/onboarding/IndividualSpaceConfigurator.jsx',
      'utf8',
    )
    expect(spaceSrc).not.toMatch(/1\s*BHK|2\s*BHK|3\s*BHK|4\s*BHK/i)
  })

  it('validates optional dimensions and builds structured configuration records cleanly', () => {
    expect(sanitizeRoomDimensions({ length: '14.56', width: '-5', height: '10', unit: 'ft' })).toEqual({
      length: '14.6',
      width: '',
      height: '10',
      unit: 'ft',
    })

    const rec = buildHomeConfigurationRecord({
      experienceType: EXPERIENCE_IDS.COMPLETE_HOME,
      homeType: HOME_TYPES.BHK_3,
      requiredRooms: buildRequiredRoomsForLayout(getHomeLayoutByType(HOME_TYPES.BHK_3)),
      optionalRooms: [{ roomId: 'opt-home-office', roomName: 'Home Office', roomType: 'workspace' }],
      roomDimensions: { length: '16', width: '12', height: '10', unit: 'ft' },
      additionalRequirements: 'Spacious living room with modern TV unit',
    })
    expect(rec.homeType).toBe('3bhk')
    expect(rec.optionalRooms).toHaveLength(1)
    expect(rec.roomDimensions.length).toBe('16')
    expect(rec.additionalRequirements).toContain('modern TV unit')
  })
})
