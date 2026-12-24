import fs from 'fs'
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_FAMILY_DIALOGUE,
  FAMILY_MEMBERS,
  getActiveFamilyMembers,
  getFamilyDialogue,
  getRefreshmentResponse,
  REFRESHMENT_OPTIONS,
} from '../../Frontend/src/features/exploreHome/constants/familyConfig.js'
import { HOME_TYPES } from '../../Frontend/src/features/exploreHome/constants/homeLayouts.js'

describe('AUREVA Virtual Home Visit – Step 8 Family Members & Home Environment', () => {
  it('scales active family members appropriately by home type without collisions', () => {
    const oneBhk = getActiveFamilyMembers(HOME_TYPES.BHK_1)
    const twoBhk = getActiveFamilyMembers(HOME_TYPES.BHK_2)
    const threeBhk = getActiveFamilyMembers(HOME_TYPES.BHK_3)
    const villa = getActiveFamilyMembers(HOME_TYPES.VILLA)

    expect(oneBhk).toHaveLength(1)
    expect(twoBhk).toHaveLength(1)
    expect(threeBhk).toHaveLength(2)
    expect(villa).toHaveLength(2)

    // Family member positions must stay clear of representative spot (-0.92, 3.9) and coffee table (-3.55, 2.95)
    for (const m of FAMILY_MEMBERS) {
      const [mx, , mz] = m.position
      const distRep = Math.hypot(mx - -0.92, mz - 3.9)
      const distTable = Math.hypot(mx - -3.55, mz - 2.95)
      expect(distRep).toBeGreaterThan(1.0)
      expect(distTable).toBeGreaterThan(1.0)
    }
  })

  it('supports Chai, Coffee, Water and No thanks refreshment choices cleanly', () => {
    const ids = REFRESHMENT_OPTIONS.map((o) => o.id)
    expect(ids).toEqual(['chai', 'coffee', 'water', 'none'])

    expect(getRefreshmentResponse('chai').showTrayProp).toBe(true)
    expect(getRefreshmentResponse('coffee').showTrayProp).toBe(true)
    expect(getRefreshmentResponse('water').showTrayProp).toBe(true)
    expect(getRefreshmentResponse('none').showTrayProp).toBe(false)
    // Unknown option falls back safely to 'none'
    expect(getRefreshmentResponse('unknown').id).toBe('none')
  })

  it('keeps family dialogue configurable without hardcoding rigid relationship names', () => {
    expect(DEFAULT_FAMILY_DIALOGUE.repLivingIntro).toContain('living area')
    expect(DEFAULT_FAMILY_DIALOGUE.hostAcknowledge).toBe('Bilkul, abhi laati hoon.')
    const custom = getFamilyDialogue({ repOfferLine: 'Custom offer?' })
    expect(custom.repOfferLine).toBe('Custom offer?')
    expect(custom.hostAcknowledge).toBe('Bilkul, abhi laati hoon.')
  })

  it('does not integrate LLM APIs, real-time voice, or navbar/footer links in Step 8', () => {
    const panelSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/dialogue/FamilyWelcomePanel.jsx',
      'utf8',
    )
    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    expect(panelSrc).not.toMatch(/openai|speechSynthesis|\/api\/consultation/i)
    expect(navSrc).not.toContain('/explore-home')
  })
})
