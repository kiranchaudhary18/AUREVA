import fs from 'fs'
import { describe, expect, it } from 'vitest'
import {
  createInitialExperienceState,
  EXPERIENCE_IDS,
  EXPERIENCE_OPTIONS,
  getExperienceById,
  getStageForExperience,
  sanitizeExperienceState,
  VISIT_STAGES,
} from '../../Frontend/src/features/exploreHome/constants/experienceConfig.js'

describe('AUREVA Virtual Home Visit – Step 2 Experience Selection', () => {
  it('defines all four required experience options with valid target stages', () => {
    expect(EXPERIENCE_OPTIONS).toHaveLength(4)

    const ids = EXPERIENCE_OPTIONS.map((o) => o.id)
    expect(ids).toEqual([
      EXPERIENCE_IDS.DREAM_HOME,
      EXPERIENCE_IDS.HOME_OFFICE,
      EXPERIENCE_IDS.LUXURY_VILLA,
      EXPERIENCE_IDS.SPECIFIC_ROOM,
    ])

    for (const option of EXPERIENCE_OPTIONS) {
      expect(option.title).toBeTruthy()
      expect(option.description).toBeTruthy()
      expect(option.cta).toBeTruthy()
      expect(getStageForExperience(option.id)).toBe(option.nextStage)
      expect(getExperienceById(option.id)?.id).toBe(option.id)
    }
  })

  it('starts at experience-select with clean null selections', () => {
    expect(createInitialExperienceState()).toEqual({
      selectedExperience: null,
      selectedHomeType: null,
      selectedLayoutId: null,
      selectedRoom: null,
      currentStage: VISIT_STAGES.EXPERIENCE_SELECT,
    })
  })

  it('sanitizes malformed or inconsistent persisted session state safely', () => {
    expect(sanitizeExperienceState(null)).toEqual(createInitialExperienceState())
    expect(sanitizeExperienceState('not-an-object')).toEqual(
      createInitialExperienceState(),
    )

    // Stage requiring an experience without a valid experienceId falls back to experience-select
    expect(
      sanitizeExperienceState({
        selectedExperience: 'invalid-id',
        currentStage: VISIT_STAGES.HOME_CONFIG,
      }).currentStage,
    ).toBe(VISIT_STAGES.EXPERIENCE_SELECT)

    // Valid persisted selection preserves selectedExperience, selectedHomeType, selectedRoom
    expect(
      sanitizeExperienceState({
        selectedExperience: EXPERIENCE_IDS.DREAM_HOME,
        selectedHomeType: '3bhk',
        selectedRoom: 'living-room',
        currentStage: VISIT_STAGES.EXPERIENCE_SELECT,
      }),
    ).toEqual({
      selectedExperience: EXPERIENCE_IDS.DREAM_HOME,
      selectedHomeType: '3bhk',
      selectedLayoutId: null,
      selectedRoom: 'living-room',
      currentStage: VISIT_STAGES.EXPERIENCE_SELECT,
    })

    // Invalid stage falls back to experience-select while preserving valid selection
    expect(
      sanitizeExperienceState({
        selectedExperience: EXPERIENCE_IDS.LUXURY_VILLA,
        currentStage: 'unknown-stage',
      }),
    ).toEqual({
      selectedExperience: EXPERIENCE_IDS.LUXURY_VILLA,
      selectedHomeType: null,
      selectedLayoutId: null,
      selectedRoom: null,
      currentStage: VISIT_STAGES.EXPERIENCE_SELECT,
    })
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
    expect(selectorSrc).not.toMatch(/₹|1\s*BHK|2\s*BHK|3\s*BHK/i)
    expect(placeholderSrc).not.toMatch(/₹|1\s*BHK|2\s*BHK|3\s*BHK/i)
  })
})
