import fs from 'fs'
import { describe, expect, it } from 'vitest'
import {
  buildExperienceSelectionRecord,
  canContinueExperience,
  createInitialExperienceState,
  EXPERIENCE_IDS,
  EXPERIENCE_OPTIONS,
  getExperienceById,
  getStageForExperience,
  sanitizeExperienceState,
  validateCustomSpaceName,
  VISIT_STAGES,
} from '../../Frontend/src/features/exploreHome/constants/experienceConfig.js'

describe('AUREVA Virtual Home Visit – Step 2 Experience Selection (6 Options)', () => {
  it('defines all six required experience options with valid target stages', () => {
    expect(EXPERIENCE_OPTIONS).toHaveLength(6)

    const ids = EXPERIENCE_OPTIONS.map((o) => o.id)
    expect(ids).toEqual([
      EXPERIENCE_IDS.COMPLETE_HOME,
      EXPERIENCE_IDS.HOME_OFFICE,
      EXPERIENCE_IDS.LIVING_ROOM,
      EXPERIENCE_IDS.BEDROOM,
      EXPERIENCE_IDS.DINING_ROOM,
      EXPERIENCE_IDS.OTHER_SPACE,
    ])

    for (const option of EXPERIENCE_OPTIONS) {
      expect(option.title).toBeTruthy()
      expect(option.description).toBeTruthy()
      expect(option.cta).toBeTruthy()
      expect(getStageForExperience(option.id)).toBe(option.nextStage)
      expect(getExperienceById(option.id)?.id).toBe(option.id)
    }

    expect(getStageForExperience(EXPERIENCE_IDS.COMPLETE_HOME)).toBe(VISIT_STAGES.HOME_CONFIG)
    expect(getStageForExperience(EXPERIENCE_IDS.HOME_OFFICE)).toBe(VISIT_STAGES.OFFICE_CONFIG)
    expect(getStageForExperience(EXPERIENCE_IDS.LIVING_ROOM)).toBe(VISIT_STAGES.LIVING_CONFIG)
    expect(getStageForExperience(EXPERIENCE_IDS.BEDROOM)).toBe(VISIT_STAGES.BEDROOM_CONFIG)
    expect(getStageForExperience(EXPERIENCE_IDS.DINING_ROOM)).toBe(VISIT_STAGES.DINING_CONFIG)
    expect(getStageForExperience(EXPERIENCE_IDS.OTHER_SPACE)).toBe(VISIT_STAGES.CUSTOM_SPACE_CONFIG)
  })

  it('starts cleanly with null selection and validates Other Space custom names', () => {
    expect(createInitialExperienceState()).toEqual({
      selectedExperience: null,
      customSpaceName: '',
      selectedAt: null,
      selectedHomeType: null,
      selectedLayoutId: null,
      selectedRoom: null,
      currentStage: VISIT_STAGES.EXPERIENCE_SELECT,
    })

    expect(canContinueExperience(null)).toBe(false)
    expect(canContinueExperience(EXPERIENCE_IDS.COMPLETE_HOME)).toBe(true)
    expect(canContinueExperience(EXPERIENCE_IDS.HOME_OFFICE)).toBe(true)
    expect(canContinueExperience(EXPERIENCE_IDS.OTHER_SPACE, '')).toBe(false)
    expect(canContinueExperience(EXPERIENCE_IDS.OTHER_SPACE, 'A')).toBe(false)
    expect(canContinueExperience(EXPERIENCE_IDS.OTHER_SPACE, 'Study Room')).toBe(true)

    expect(validateCustomSpaceName('  Study   Room  ')).toEqual({
      valid: true,
      value: 'Study Room',
      error: '',
    })

    const rec = buildExperienceSelectionRecord({
      experienceType: EXPERIENCE_IDS.OTHER_SPACE,
      customSpaceName: 'Study Room',
      selectedAt: '2026-12-24T10:00:00.000Z',
    })
    expect(rec).toEqual({
      experienceType: 'other-space',
      customSpaceName: 'Study Room',
      selectedAt: '2026-12-24T10:00:00.000Z',
    })
  })

  it('sanitizes persisted state and migrates legacy experience IDs safely', () => {
    expect(sanitizeExperienceState(null)).toEqual(createInitialExperienceState())

    // Legacy "dream-home" migrates cleanly to "complete-home"
    expect(
      sanitizeExperienceState({
        selectedExperience: 'dream-home',
        currentStage: VISIT_STAGES.HOME_CONFIG,
      }).selectedExperience,
    ).toBe(EXPERIENCE_IDS.COMPLETE_HOME)

    // Cannot land on custom-space-config without a valid custom space name
    expect(
      sanitizeExperienceState({
        selectedExperience: EXPERIENCE_IDS.OTHER_SPACE,
        customSpaceName: '',
        currentStage: VISIT_STAGES.CUSTOM_SPACE_CONFIG,
      }).currentStage,
    ).toBe(VISIT_STAGES.EXPERIENCE_SELECT)

    // Valid custom space name preserved
    const validCustom = sanitizeExperienceState({
      selectedExperience: EXPERIENCE_IDS.OTHER_SPACE,
      customSpaceName: 'Balcony Lounge',
      selectedAt: '2026-12-24T10:00:00.000Z',
      currentStage: VISIT_STAGES.CUSTOM_SPACE_CONFIG,
    })
    expect(validCustom.currentStage).toBe(VISIT_STAGES.CUSTOM_SPACE_CONFIG)
    expect(validCustom.customSpaceName).toBe('Balcony Lounge')
  })

  it('keeps /explore-home out of Navbar and Footer and preserves homepage promo CTA', () => {
    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    const promoSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/components/home/ExploreHomePromo.jsx',
      'utf8',
    )
    expect(navSrc).not.toContain('/explore-home')
    expect(promoSrc).toContain('to="/explore-home"')
    expect(promoSrc).toContain('Explore 3D Home')
  })

  it('does not include BHK configuration UI or fake product prices in Step 2 components', () => {
    const selectorSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/onboarding/ExperienceSelector.jsx',
      'utf8',
    )
    const placeholderSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/onboarding/ExperienceStagePlaceholder.jsx',
      'utf8',
    )
    expect(selectorSrc).toContain('What would you like to furnish?')
    expect(selectorSrc).not.toMatch(/₹|1\s*BHK|2\s*BHK|3\s*BHK/i)
    expect(placeholderSrc).not.toMatch(/₹|1\s*BHK|2\s*BHK|3\s*BHK/i)
  })
})
