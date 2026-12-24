import fs from 'fs'
import { describe, expect, it } from 'vitest'
import {
  CONVERSATION_STEPS,
  createInitialConversationState,
  formatPreferenceSummary,
  getStepById,
  hasStepAnswer,
  sanitizeConversationState,
  toggleConversationOption,
} from '../../Frontend/src/features/exploreHome/constants/conversationConfig.js'
import {
  CONSULTATION_AI_MODE,
  sendConsultationMessage,
} from '../../Frontend/src/features/exploreHome/services/consultationAIService.js'

describe('AUREVA Virtual Home Visit – Step 9 Interactive Conversation', () => {
  it('defines all five required consultation questions with single/multi modes', () => {
    expect(CONVERSATION_STEPS).toHaveLength(5)
    expect(CONVERSATION_STEPS.map((s) => s.id)).toEqual([
      'interiorStyle',
      'furnitureCategories',
      'budgetRange',
      'colorPreferences',
      'specialRequirements',
    ])
    expect(getStepById('interiorStyle').selectionMode).toBe('single')
    expect(getStepById('furnitureCategories').selectionMode).toBe('multi')
    expect(getStepById('budgetRange').selectionMode).toBe('single')
    expect(getStepById('budgetRange').helperNote).toMatch(/approximate preference/i)
    expect(getStepById('colorPreferences').selectionMode).toBe('multi')
    expect(getStepById('specialRequirements').selectionMode).toBe('multi')
  })

  it('handles single-select, multi-select, and mutually exclusive options cleanly', () => {
    const styleStep = getStepById('interiorStyle')
    expect(toggleConversationOption(styleStep, null, 'modern-minimal')).toBe(
      'modern-minimal',
    )
    expect(toggleConversationOption(styleStep, 'modern-minimal', 'luxury-premium')).toBe(
      'luxury-premium',
    )

    const reqStep = getStepById('specialRequirements')
    let reqs = toggleConversationOption(reqStep, [], 'more-storage')
    reqs = toggleConversationOption(reqStep, reqs, 'family-friendly')
    expect(reqs).toEqual(['more-storage', 'family-friendly'])
    // Selecting exclusive "none" clears specific items
    reqs = toggleConversationOption(reqStep, reqs, 'none')
    expect(reqs).toEqual(['none'])
    // Selecting a specific option clears "none"
    reqs = toggleConversationOption(reqStep, reqs, 'space-saving')
    expect(reqs).toEqual(['space-saving'])
    expect(hasStepAnswer(reqStep, reqs)).toBe(true)
    expect(hasStepAnswer(reqStep, [])).toBe(false)
  })

  it('sanitizes persisted state and formats final summary accurately', () => {
    expect(sanitizeConversationState('bad-data', 'dream-home')).toEqual(
      createInitialConversationState('dream-home'),
    )

    const clean = sanitizeConversationState({
      homeExperienceType: 'dream-home',
      interiorStyle: 'modern-minimal',
      furnitureCategories: ['living-sofa', 'bedroom', 'invalid-cat'],
      budgetRange: '50k-100k',
      colorPreferences: ['walnut-brown', 'warm-beige'],
      specialRequirements: ['more-storage'],
      completedSteps: ['interiorStyle', 'budgetRange'],
      currentStepIndex: 99,
      isSummaryView: true,
    })

    expect(clean.currentStepIndex).toBe(4)
    expect(clean.furnitureCategories).toEqual(['living-sofa', 'bedroom'])

    const summary = formatPreferenceSummary(clean)
    expect(summary).toHaveLength(5)
    expect(summary[0].value).toBe('Modern & Minimal')
    expect(summary[1].value).toBe('Sofa & Living Room Furniture, Bedroom Furniture')
    expect(summary[2].value).toBe('₹50,000–₹1,00,000')
    expect(summary[3].value).toBe('Walnut Brown, Warm Beige')
    expect(summary[4].value).toBe('More Storage')
  })

  it('keeps AI consultation adapter in scripted-only mode with zero API calls', async () => {
    expect(CONSULTATION_AI_MODE).toBe('scripted')
    const res = await sendConsultationMessage({ message: 'Suggest a sofa' })
    expect(res.enabled).toBe(false)
    expect(res.mode).toBe('scripted')
    expect(res.message).toBeNull()

    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    expect(navSrc).not.toContain('/explore-home')
  })
})
