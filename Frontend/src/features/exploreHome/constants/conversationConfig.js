/**
 * Centralized scripted conversation definitions, option rules, and preference
 * sanitization helpers for AUREVA Interactive Consultation (Step 9).
 *
 * Pure JS module (zero JSX/Three imports) for direct Node/Vitest validation
 * and clean separation from future LLM/AI dialogue integration.
 */

export const CONVERSATION_STORAGE_KEY = 'aureva_consultation_preferences'

export const CONVERSATION_STEPS = Object.freeze([
  {
    id: 'interiorStyle',
    order: 1,
    eyebrow: 'Home Experience',
    title: 'Interior Style',
    selectionMode: 'single',
    question:
      'Toh aapka swagat hai! Aaj hum aapke dream home ko explore karenge. Aap kis tarah ka home design karna chahenge?',
    helperNote: 'Choose the aesthetic direction that feels most like home.',
    options: Object.freeze([
      { id: 'modern-minimal', label: 'Modern & Minimal' },
      { id: 'luxury-premium', label: 'Luxury & Premium' },
      { id: 'traditional-elegant', label: 'Traditional & Elegant' },
      { id: 'contemporary-comfortable', label: 'Contemporary & Comfortable' },
    ]),
  },
  {
    id: 'furnitureCategories',
    order: 2,
    eyebrow: 'Furniture Requirements',
    title: 'Spaces & Furniture',
    selectionMode: 'multi',
    question:
      'Bahut badhiya! Aap apne ghar ke liye sabse pehle kis type ka furniture dekhna chahenge?',
    helperNote: 'Select one or more categories.',
    options: Object.freeze([
      { id: 'living-sofa', label: 'Sofa & Living Room Furniture' },
      { id: 'bedroom', label: 'Bedroom Furniture' },
      { id: 'dining', label: 'Dining Table & Chairs' },
      { id: 'home-office', label: 'Home Office Furniture' },
      { id: 'complete-home', label: 'Complete Home Furniture', exclusive: true },
    ]),
  },
  {
    id: 'budgetRange',
    order: 3,
    eyebrow: 'Budget Preference',
    title: 'Approximate Budget',
    selectionMode: 'single',
    question: 'Furniture select karte waqt aapka approximate budget kya rahega?',
    helperNote: 'This is an approximate preference, not a final quotation.',
    options: Object.freeze([
      { id: 'under-25k', label: 'Under ₹25,000' },
      { id: '25k-50k', label: '₹25,000–₹50,000' },
      { id: '50k-100k', label: '₹50,000–₹1,00,000' },
      { id: '100k-200k', label: '₹1,00,000–₹2,00,000' },
      { id: 'above-200k', label: 'Above ₹2,00,000' },
      { id: 'undecided', label: 'Not decided yet' },
    ]),
  },
  {
    id: 'colorPreferences',
    order: 4,
    eyebrow: 'Colour Palette',
    title: 'Preferred Colours',
    selectionMode: 'multi',
    question: 'Aapko furniture mein kaunse colours pasand hain?',
    helperNote: 'Select one or more tones you love.',
    options: Object.freeze([
      { id: 'warm-beige', label: 'Warm Beige' },
      { id: 'walnut-brown', label: 'Walnut Brown' },
      { id: 'natural-wood', label: 'Natural Wood' },
      { id: 'white-cream', label: 'White & Cream' },
      { id: 'dark-bold', label: 'Dark & Bold' },
      { id: 'explore', label: 'Let me explore', exclusive: true },
    ]),
  },
  {
    id: 'specialRequirements',
    order: 5,
    eyebrow: 'Personal Requirements',
    title: 'Lifestyle Priorities',
    selectionMode: 'multi',
    question:
      'Kya aapki koi special requirement hai? Jaise extra storage, compact furniture ya family-friendly design?',
    helperNote: 'Select any priorities that matter to your household.',
    options: Object.freeze([
      { id: 'more-storage', label: 'More Storage' },
      { id: 'space-saving', label: 'Space Saving' },
      { id: 'family-friendly', label: 'Family Friendly' },
      { id: 'premium-luxury', label: 'Premium Luxury Look' },
      { id: 'easy-maintenance', label: 'Easy Maintenance' },
      { id: 'none', label: 'No Special Requirement', exclusive: true },
    ]),
  },
])

export const CONVERSATION_SUMMARY_MESSAGE =
  'Bahut shukriya! Aapki preferences save ho gayi hain. Ab hum aapke pasand ke hisaab se rooms aur furniture explore kar sakte hain.'

export const CONVERSATION_HANDOFF_MESSAGE =
  'Great! Let us explore every room freely — your saved preferences are ready anytime.'

export function getStepById(stepId) {
  return CONVERSATION_STEPS.find((s) => s.id === stepId) || null
}

export function getStepByIndex(index) {
  if (typeof index !== 'number' || index < 0 || index >= CONVERSATION_STEPS.length) {
    return null
  }
  return CONVERSATION_STEPS[index]
}

export function getOptionLabel(stepId, optionId) {
  const step = getStepById(stepId)
  if (!step || !optionId) return null
  return step.options.find((o) => o.id === optionId)?.label || null
}

export function createInitialConversationState(homeExperienceType = null) {
  return {
    homeExperienceType: homeExperienceType || null,
    interiorStyle: null,
    furnitureCategories: [],
    budgetRange: null,
    colorPreferences: [],
    specialRequirements: [],
    completedSteps: [],
    skippedSteps: [],
    currentStepIndex: 0,
    isSummaryView: false,
    isCompleted: false,
  }
}

function validSingle(stepId, val) {
  const step = getStepById(stepId)
  if (!step || typeof val !== 'string') return null
  return step.options.some((o) => o.id === val) ? val : null
}

function validMulti(stepId, list) {
  const step = getStepById(stepId)
  if (!step || !Array.isArray(list)) return []
  const allowed = new Set(step.options.map((o) => o.id))
  return Array.from(new Set(list.filter((id) => typeof id === 'string' && allowed.has(id))))
}

function validStepIds(list) {
  if (!Array.isArray(list)) return []
  const allowed = new Set(CONVERSATION_STEPS.map((s) => s.id))
  return Array.from(new Set(list.filter((id) => typeof id === 'string' && allowed.has(id))))
}

export function sanitizeConversationState(raw, fallbackExperience = null) {
  const base = createInitialConversationState(fallbackExperience)
  if (!raw || typeof raw !== 'object') return base

  const maxIdx = CONVERSATION_STEPS.length - 1
  const currentStepIndex = Math.max(
    0,
    Math.min(maxIdx, Math.floor(Number(raw.currentStepIndex) || 0)),
  )

  return {
    homeExperienceType:
      typeof raw.homeExperienceType === 'string' && raw.homeExperienceType.trim()
        ? raw.homeExperienceType.trim().slice(0, 40)
        : fallbackExperience || null,
    interiorStyle: validSingle('interiorStyle', raw.interiorStyle),
    furnitureCategories: validMulti('furnitureCategories', raw.furnitureCategories),
    budgetRange: validSingle('budgetRange', raw.budgetRange),
    colorPreferences: validMulti('colorPreferences', raw.colorPreferences),
    specialRequirements: validMulti('specialRequirements', raw.specialRequirements),
    completedSteps: validStepIds(raw.completedSteps),
    skippedSteps: validStepIds(raw.skippedSteps),
    currentStepIndex,
    isSummaryView: Boolean(raw.isSummaryView),
    isCompleted: Boolean(raw.isCompleted),
  }
}

/**
 * Computes next answer value for single-select or multi-select steps,
 * respecting mutually exclusive options (e.g., "No Special Requirement").
 */
export function toggleConversationOption(step, currentValue, optionId) {
  if (!step) return currentValue
  const option = step.options.find((o) => o.id === optionId)
  if (!option) return currentValue

  if (step.selectionMode === 'single') {
    return optionId
  }

  const currentList = Array.isArray(currentValue) ? currentValue : []
  const exists = currentList.includes(optionId)

  if (option.exclusive) {
    return exists ? [] : [optionId]
  }

  // Selecting a non-exclusive option clears any active exclusive option
  const withoutExclusives = currentList.filter((id) => {
    const meta = step.options.find((o) => o.id === id)
    return meta && !meta.exclusive
  })

  if (exists) {
    return withoutExclusives.filter((id) => id !== optionId)
  }
  return [...withoutExclusives, optionId]
}

export function hasStepAnswer(step, value) {
  if (!step) return false
  if (step.selectionMode === 'single') return Boolean(value)
  return Array.isArray(value) && value.length > 0
}

export function formatPreferenceSummary(state) {
  if (!state) return []
  return [
    {
      id: 'interiorStyle',
      label: 'Interior Style',
      value: getOptionLabel('interiorStyle', state.interiorStyle) || 'Not specified',
    },
    {
      id: 'furnitureCategories',
      label: 'Furniture Focus',
      value:
        state.furnitureCategories?.length > 0
          ? state.furnitureCategories
              .map((id) => getOptionLabel('furnitureCategories', id))
              .filter(Boolean)
              .join(', ')
          : 'Not specified',
    },
    {
      id: 'budgetRange',
      label: 'Approximate Budget',
      value: getOptionLabel('budgetRange', state.budgetRange) || 'Not decided yet',
    },
    {
      id: 'colorPreferences',
      label: 'Colour Palette',
      value:
        state.colorPreferences?.length > 0
          ? state.colorPreferences
              .map((id) => getOptionLabel('colorPreferences', id))
              .filter(Boolean)
              .join(', ')
          : 'Not specified',
    },
    {
      id: 'specialRequirements',
      label: 'Special Requirements',
      value:
        state.specialRequirements?.length > 0
          ? state.specialRequirements
              .map((id) => getOptionLabel('specialRequirements', id))
              .filter(Boolean)
              .join(', ')
          : 'None specified',
    },
  ]
}
