/**
 * Centralized configuration and pure state helpers for the AUREVA Virtual Home Visit
 * Experience Selection screen (Step 2).
 *
 * Pure module (zero JSX / image imports) so constants, validation, and sanitization
 * helpers can be unit-tested directly in Node/Vitest without React transforms.
 */

export const EXPERIENCE_IDS = Object.freeze({
  COMPLETE_HOME: 'complete-home',
  HOME_OFFICE: 'home-office',
  LIVING_ROOM: 'living-room',
  BEDROOM: 'bedroom',
  DINING_ROOM: 'dining-room',
  OTHER_SPACE: 'other-space',
})

export const VISIT_STAGES = Object.freeze({
  EXPERIENCE_SELECT: 'experience-select',
  HOME_CONFIG: 'home-config',
  OFFICE_CONFIG: 'office-config',
  LIVING_CONFIG: 'living-config',
  BEDROOM_CONFIG: 'bedroom-config',
  DINING_CONFIG: 'dining-config',
  CUSTOM_SPACE_CONFIG: 'custom-space-config',
  ENVIRONMENT_PREVIEW: 'environment-preview',
  EXTERIOR_VIEW: 'exterior-view',
  FREE_EXPLORE: 'free-explore',
})

export const EXPERIENCE_STORAGE_KEY = 'aureva_virtual_visit_state'

export const EXPERIENCE_OPTIONS = Object.freeze([
  {
    id: EXPERIENCE_IDS.COMPLETE_HOME,
    number: '01',
    eyebrow: 'Entire Residence',
    title: 'Complete Home',
    description: "Let's plan beautiful furniture for your entire home.",
    cta: 'Select Complete Home',
    nextStage: VISIT_STAGES.HOME_CONFIG,
    nextStageTitle: 'Home Configuration',
    nextStageSubtitle:
      'In the next step, you will select your home layout so our AUREVA consultant can plan every room with you.',
    upcomingHighlights: ['Full Home Layout', 'Room-by-Room Plan', 'Guided Visit'],
    imageKey: 'complete-home',
    imageAlt:
      'Modern warm Indian residence with open-plan living room, dining area, and sunlit architectural interiors',
  },
  {
    id: EXPERIENCE_IDS.HOME_OFFICE,
    number: '02',
    eyebrow: 'Focused Workspace',
    title: 'Home Office',
    description: 'Create a comfortable and productive workspace.',
    cta: 'Select Home Office',
    nextStage: VISIT_STAGES.OFFICE_CONFIG,
    nextStageTitle: 'Home Office Configuration',
    nextStageSubtitle:
      'In the next step, you will configure your workspace layout, desk preferences, storage, and seating needs.',
    upcomingHighlights: ['Ergonomic Desk', 'Storage Planning', 'Ambient Lighting'],
    imageKey: 'home-office',
    imageAlt:
      'Warm contemporary home office with solid walnut desk, tailored chair, architectural bookshelf, and ambient lighting',
  },
  {
    id: EXPERIENCE_IDS.LIVING_ROOM,
    number: '03',
    eyebrow: 'Heart of the Home',
    title: 'Living Room',
    description: 'Design a welcoming space for family and guests.',
    cta: 'Select Living Room',
    nextStage: VISIT_STAGES.LIVING_CONFIG,
    nextStageTitle: 'Living Room Configuration',
    nextStageSubtitle:
      'In the next step, you will tailor your seating arrangement, coffee table style, and living area mood.',
    upcomingHighlights: ['Seating Layout', 'Coffee & Side Tables', 'Warm Palette'],
    imageKey: 'living-room',
    imageAlt:
      'Sunlit luxury minimal living room with sculpted beige sofa, walnut coffee table, and natural linen textures',
  },
  {
    id: EXPERIENCE_IDS.BEDROOM,
    number: '04',
    eyebrow: 'Private Sanctuary',
    title: 'Bedroom',
    description: 'Create a relaxing and beautifully furnished bedroom.',
    cta: 'Select Bedroom',
    nextStage: VISIT_STAGES.BEDROOM_CONFIG,
    nextStageTitle: 'Bedroom Configuration',
    nextStageSubtitle:
      'In the next step, you will customize bed style, wardrobe storage, bedside tables, and calming finishes.',
    upcomingHighlights: ['Bed & Headboard', 'Wardrobe Storage', 'Soft Lighting'],
    imageKey: 'bedroom',
    imageAlt:
      'Calm contemporary bedroom with fluted walnut headboard, warm cream bedding, and travertine nightstand',
  },
  {
    id: EXPERIENCE_IDS.DINING_ROOM,
    number: '05',
    eyebrow: 'Gather & Dine',
    title: 'Dining Room',
    description: 'Plan a beautiful space for everyday meals and gatherings.',
    cta: 'Select Dining Room',
    nextStage: VISIT_STAGES.DINING_CONFIG,
    nextStageTitle: 'Dining Room Configuration',
    nextStageSubtitle:
      'In the next step, you will choose seating capacity, dining table silhouette, and sideboard storage.',
    upcomingHighlights: ['Dining Table', 'Chair Pairing', 'Sideboard Storage'],
    imageKey: 'dining-room',
    imageAlt:
      'Minimalist dining room featuring sculpted solid walnut table, upholstered dining chairs, and warm pendant light',
  },
  {
    id: EXPERIENCE_IDS.OTHER_SPACE,
    number: '06',
    eyebrow: 'Custom Space',
    title: 'Other Space',
    description: 'Have another space in mind? Tell us what you want to furnish.',
    cta: 'Specify Your Space',
    nextStage: VISIT_STAGES.CUSTOM_SPACE_CONFIG,
    nextStageTitle: 'Custom Space Configuration',
    nextStageSubtitle:
      'In the next step, our AUREVA consultant will help plan furniture tailored specifically to your named space.',
    upcomingHighlights: ['Tailored Layout', 'Custom Styling', 'Guided Consultation'],
    imageKey: 'other-space',
    isCollage: true,
    requiresCustomName: true,
    imageAlt:
      'Editorial interior collage showcasing versatile AUREVA living, bedroom, dining, and study room designs',
  },
])

const LEGACY_EXPERIENCE_MAP = Object.freeze({
  'dream-home': EXPERIENCE_IDS.COMPLETE_HOME,
  'luxury-villa': EXPERIENCE_IDS.COMPLETE_HOME,
  'specific-room': EXPERIENCE_IDS.LIVING_ROOM,
})

const VALID_EXPERIENCE_IDS = new Set(Object.values(EXPERIENCE_IDS))
const VALID_STAGES = new Set(Object.values(VISIT_STAGES))

export function getExperienceById(id) {
  if (!id) return null
  const normalized = LEGACY_EXPERIENCE_MAP[id] || id
  return EXPERIENCE_OPTIONS.find((opt) => opt.id === normalized) || null
}

export function getStageForExperience(experienceId) {
  return getExperienceById(experienceId)?.nextStage || VISIT_STAGES.EXPERIENCE_SELECT
}

export function validateCustomSpaceName(raw = '') {
  const cleaned = String(raw || '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (!cleaned) {
    return { valid: false, value: '', error: 'Please enter the name of your space.' }
  }
  if (cleaned.length < 2) {
    return { valid: false, value: cleaned, error: 'Space name must be at least 2 characters.' }
  }
  if (cleaned.length > 60) {
    return { valid: false, value: cleaned.slice(0, 60), error: 'Space name cannot exceed 60 characters.' }
  }
  return { valid: true, value: cleaned, error: '' }
}

export function canContinueExperience(experienceType, customSpaceName = '') {
  if (!VALID_EXPERIENCE_IDS.has(experienceType)) return false
  if (experienceType === EXPERIENCE_IDS.OTHER_SPACE) {
    return validateCustomSpaceName(customSpaceName).valid
  }
  return true
}

export function buildExperienceSelectionRecord({
  experienceType = null,
  customSpaceName = null,
  selectedAt = null,
} = {}) {
  const validId = VALID_EXPERIENCE_IDS.has(experienceType) ? experienceType : null
  const cleanedName =
    validId === EXPERIENCE_IDS.OTHER_SPACE && customSpaceName
      ? String(customSpaceName).replace(/\s+/g, ' ').trim().slice(0, 60) || null
      : null
  return {
    experienceType: validId,
    customSpaceName: cleanedName,
    selectedAt: validId ? selectedAt || new Date().toISOString() : null,
  }
}

export function createInitialExperienceState() {
  return {
    selectedExperience: null,
    customSpaceName: '',
    selectedAt: null,
    selectedHomeType: null,
    selectedLayoutId: null,
    selectedRoom: null,
    currentStage: VISIT_STAGES.EXPERIENCE_SELECT,
  }
}

/**
 * Sanitizes persisted session data so malformed/stale entries never break navigation
 * and only minimal, non-sensitive identifiers are retained.
 */
export function sanitizeExperienceState(raw) {
  const base = createInitialExperienceState()
  if (!raw || typeof raw !== 'object') return base

  const rawExp = raw.selectedExperience || raw.experienceType || null
  const mappedExp = rawExp ? LEGACY_EXPERIENCE_MAP[rawExp] || rawExp : null
  const selectedExperience = VALID_EXPERIENCE_IDS.has(mappedExp) ? mappedExp : null

  const customSpaceName =
    selectedExperience === EXPERIENCE_IDS.OTHER_SPACE && typeof raw.customSpaceName === 'string'
      ? raw.customSpaceName.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, 60)
      : ''

  const selectedAt =
    selectedExperience && typeof raw.selectedAt === 'string' ? raw.selectedAt : null

  const selectedHomeType =
    typeof raw.selectedHomeType === 'string' && raw.selectedHomeType.trim()
      ? raw.selectedHomeType.trim().slice(0, 40)
      : null
  const selectedLayoutId =
    typeof raw.selectedLayoutId === 'string' && raw.selectedLayoutId.trim()
      ? raw.selectedLayoutId.trim().slice(0, 60)
      : null
  const selectedRoom =
    typeof raw.selectedRoom === 'string' && raw.selectedRoom.trim()
      ? raw.selectedRoom.trim().slice(0, 40)
      : null

  let currentStage = VALID_STAGES.has(raw.currentStage)
    ? raw.currentStage
    : VISIT_STAGES.EXPERIENCE_SELECT

  if (
    currentStage !== VISIT_STAGES.EXPERIENCE_SELECT &&
    currentStage !== VISIT_STAGES.FREE_EXPLORE &&
    !selectedExperience
  ) {
    currentStage = VISIT_STAGES.EXPERIENCE_SELECT
  }

  if (
    currentStage === VISIT_STAGES.CUSTOM_SPACE_CONFIG &&
    !validateCustomSpaceName(customSpaceName).valid
  ) {
    currentStage = VISIT_STAGES.EXPERIENCE_SELECT
  }

  if (
    currentStage === VISIT_STAGES.EXTERIOR_VIEW &&
    (!selectedHomeType || !selectedLayoutId)
  ) {
    currentStage = selectedExperience
      ? VISIT_STAGES.HOME_CONFIG
      : VISIT_STAGES.EXPERIENCE_SELECT
  }

  return {
    selectedExperience,
    customSpaceName,
    selectedAt,
    selectedHomeType,
    selectedLayoutId,
    selectedRoom,
    currentStage,
  }
}
