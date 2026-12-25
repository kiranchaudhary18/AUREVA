import fs from 'fs'
import { describe, expect, it } from 'vitest'
import {
  createInitialExperienceState,
  EXPERIENCE_IDS,
  sanitizeExperienceState,
  VISIT_STAGES,
} from '../../Frontend/src/features/exploreHome/constants/experienceConfig.js'
import {
  getHomeLayoutById,
  getHomeLayoutByType,
  getRoomCountSummary,
  HOME_LAYOUTS,
  HOME_TYPES,
} from '../../Frontend/src/features/exploreHome/constants/homeLayouts.js'

describe('AUREVA Virtual Home Visit – Step 3 Home Configuration', () => {
  it('defines five distinct home layouts with unique layout IDs and required room metadata', () => {
    expect(HOME_LAYOUTS).toHaveLength(5)

    const ids = HOME_LAYOUTS.map((l) => l.layoutId)
    expect(new Set(ids).size).toBe(5)

    const types = HOME_LAYOUTS.map((l) => l.homeType)
    expect(types).toEqual([
      HOME_TYPES.BHK_1,
      HOME_TYPES.BHK_2,
      HOME_TYPES.BHK_3,
      HOME_TYPES.BHK_4,
      HOME_TYPES.VILLA,
    ])

    for (const layout of HOME_LAYOUTS) {
      expect(getHomeLayoutById(layout.layoutId)?.homeType).toBe(layout.homeType)
      expect(getHomeLayoutByType(layout.homeType)?.layoutId).toBe(layout.layoutId)
      expect(layout.bedrooms).toBeGreaterThanOrEqual(1)
      expect(layout.bathrooms).toBeGreaterThanOrEqual(1)
      expect(layout.hasLivingRoom).toBe(true)
      expect(layout.hasKitchen).toBe(true)
      expect(layout.rooms.length).toBeGreaterThanOrEqual(4)
      expect(getRoomCountSummary(layout)).toBeTruthy()

      // Every room connection must point to a real room inside the same layout
      const roomIds = new Set(layout.rooms.map((r) => r.id))
      expect(roomIds.size).toBe(layout.rooms.length)
      for (const room of layout.rooms) {
        expect(room.name).toBeTruthy()
        expect(room.x).toBeGreaterThanOrEqual(0)
        expect(room.y).toBeGreaterThanOrEqual(0)
        expect(room.w).toBeGreaterThan(0)
        expect(room.h).toBeGreaterThan(0)
        for (const targetId of room.connections || []) {
          expect(roomIds.has(targetId)).toBe(true)
        }
      }
    }
  })

  it('gives different home types distinct configurations', () => {
    const oneBhk = getHomeLayoutByType(HOME_TYPES.BHK_1)
    const twoBhk = getHomeLayoutByType(HOME_TYPES.BHK_2)
    const threeBhk = getHomeLayoutByType(HOME_TYPES.BHK_3)
    const fourBhk = getHomeLayoutByType(HOME_TYPES.BHK_4)
    const villa = getHomeLayoutByType(HOME_TYPES.VILLA)

    expect(oneBhk.bedrooms).toBe(1)
    expect(twoBhk.bedrooms).toBe(2)
    expect(threeBhk.bedrooms).toBe(3)
    expect(fourBhk.bedrooms).toBe(4)
    expect(villa.hasFamilyLounge).toBe(true)
    expect(villa.hasWorkspace).toBe(true)
    expect(villa.hasDiningRoom).toBe(true)
    expect(oneBhk.hasWorkspace).toBe(false)
    expect(oneBhk.hasFamilyLounge).toBe(false)
  })

  it('guards exterior-view stage and preserves selectedLayoutId safely', () => {
    expect(createInitialExperienceState().selectedLayoutId).toBeNull()

    // Exterior view without a selected layout redirects safely back to home-config
    expect(
      sanitizeExperienceState({
        selectedExperience: EXPERIENCE_IDS.COMPLETE_HOME,
        selectedHomeType: null,
        selectedLayoutId: null,
        currentStage: VISIT_STAGES.EXTERIOR_VIEW,
      }).currentStage,
    ).toBe(VISIT_STAGES.HOME_CONFIG)

    // Exterior view WITH valid experience + home type + layoutId is preserved
    expect(
      sanitizeExperienceState({
        selectedExperience: EXPERIENCE_IDS.COMPLETE_HOME,
        selectedHomeType: HOME_TYPES.BHK_3,
        selectedLayoutId: 'layout-3bhk-family',
        currentStage: VISIT_STAGES.EXTERIOR_VIEW,
      }),
    ).toEqual({
      selectedExperience: EXPERIENCE_IDS.COMPLETE_HOME,
      customSpaceName: '',
      selectedAt: null,
      selectedHomeType: HOME_TYPES.BHK_3,
      selectedLayoutId: 'layout-3bhk-family',
      selectedRoom: null,
      currentStage: VISIT_STAGES.EXTERIOR_VIEW,
    })
  })

  it('does not claim real property sq ft dimensions or build doorbell/character prematurely', () => {
    const cfgSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/constants/homeLayouts.js',
      'utf8',
    )
    const exteriorSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/onboarding/ExteriorStagePlaceholder.jsx',
      'utf8',
    )
    expect(cfgSrc).not.toMatch(/sq\.?\s*ft|square\s*feet/i)
    expect(exteriorSrc).not.toMatch(/<Canvas|useGLTF|DoorbellHotspot|AurevaConsultant/)
  })
})
