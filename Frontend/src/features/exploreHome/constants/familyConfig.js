import { HOME_TYPES } from './homeLayouts.js'

/**
 * Configurable family characters, scripted hospitality dialogue, and refreshment
 * interactions for AUREVA Virtual Home Visit (Step 8).
 *
 * ASSET & LICENSE NOTE:
 * No external photoreal GLB family models are currently bundled under
 * `Frontend/public/models/characters/`. Until commercially licensed rigged GLBs
 * are supplied, `FamilyCharacterModel` renders tasteful articulated figures
 * styled in warm Indian home attire harmonized to AUREVA's brand palette.
 *
 * Pure JS module (zero JSX/Three imports) for direct Node/Vitest testing.
 */

export const FAMILY_STATES = Object.freeze({
  IDLE: 'idle',
  GREETING: 'greeting',
  SERVING: 'serving',
  SEATED_IDLE: 'seated_idle',
})

export const REFRESHMENT_OPTIONS = Object.freeze([
  { id: 'chai', label: 'Chai' },
  { id: 'coffee', label: 'Coffee' },
  { id: 'water', label: 'Water' },
  { id: 'none', label: 'No thanks' },
])

export const FAMILY_MEMBERS = Object.freeze([
  {
    id: 'host-family-member',
    displayName: 'Host',
    role: 'Family Host',
    archetype: 'woman',
    modelPath: null, // Drop-in: '/models/characters/family-host-woman.glb'
    licenseStatus: 'procedural-fallback-active',
    posture: 'standing',
    position: [-2.18, 0.02, 2.02], // Beside Arlo Sofa, clear of coffee table & camera
    rotationY: 0.42, // Angled gently toward guest without robotic camera stare
    scale: [1, 1, 1],
    targetHeightMeters: 1.64,
    showForHomeTypes: [
      HOME_TYPES.BHK_1,
      HOME_TYPES.BHK_2,
      HOME_TYPES.BHK_3,
      HOME_TYPES.BHK_4,
      HOME_TYPES.VILLA,
    ],
    palette: {
      kurta: '#EADECF', // Warm cream-beige cotton kurta
      border: '#8E6446', // Subtle deep walnut hem/neckline trim
      dupatta: '#B98D68', // Warm muted walnut draped dupatta
      trousers: '#3A322A', // Soft charcoal-espresso straight pants
      skin: '#C99573', // Natural warm matte skin tone
      hair: '#241B16', // Neat tied dark hair
    },
  },
  {
    id: 'elder-family-member',
    displayName: 'Elder Family Member',
    role: 'Family Elder',
    archetype: 'elder',
    modelPath: null, // Drop-in: '/models/characters/family-elder.glb'
    licenseStatus: 'procedural-fallback-active',
    posture: 'seated',
    // Seated comfortably on left end of Arlo Sofa (cushion top y ~ 0.50m)
    position: [-4.22, 0.02, 1.56],
    rotationY: 0.24,
    scale: [1, 1, 1],
    targetHeightMeters: 1.68,
    showForHomeTypes: [HOME_TYPES.BHK_3, HOME_TYPES.BHK_4, HOME_TYPES.VILLA],
    palette: {
      kurta: '#F0E8DC', // Soft ivory kurta
      shawl: '#8D6A4E', // Warm walnut woollen drape
      trousers: '#C7B8A5', // Neutral beige pajama
      skin: '#C29070',
      hair: '#B8B1A8', // Soft silver-grey hair
    },
  },
])

export const DEFAULT_FAMILY_DIALOGUE = Object.freeze({
  repLivingIntro:
    'Ye hamara living area hai. Yahan aap apne family ke saath relax kar sakte hain.',
  repOfferLine: 'Hamare guest ke liye chai ya coffee ho jaye?',
  hostAcknowledge: 'Bilkul, abhi laati hoon.',
  hostGreeting: 'Namaste! Aapka swagat hai — aaram se baithiye.',
  refreshmentResponses: Object.freeze({
    chai: {
      id: 'chai',
      speaker: 'Family Host',
      text: 'Garma-garam chai abhi laa rahi hoon! Tab tak aap living room araam se dekh sakte hain.',
      showTrayProp: true,
      cupColor: '#9E6841',
    },
    coffee: {
      id: 'coffee',
      speaker: 'Family Host',
      text: 'Bilkul, fresh coffee taiyaar karti hoon. Aap apna home tour continue kar sakte hain.',
      showTrayProp: true,
      cupColor: '#4A3122',
    },
    water: {
      id: 'water',
      speaker: 'Family Host',
      text: 'Zaroor, paani abhi rakh deti hoon. Aaram se ghar ghoomiye.',
      showTrayProp: true,
      cupColor: '#CBD8D5',
    },
    none: {
      id: 'none',
      speaker: 'AUREVA Home Consultant',
      text: 'Koi baat nahi! Chaliye, ab araam se har room aur furniture explore karte hain.',
      showTrayProp: false,
      cupColor: null,
    },
  }),
})

export function getActiveFamilyMembers(homeType = HOME_TYPES.BHK_2) {
  const safeType = homeType || HOME_TYPES.BHK_2
  return FAMILY_MEMBERS.filter(
    (member) =>
      Array.isArray(member.showForHomeTypes) &&
      member.showForHomeTypes.includes(safeType),
  )
}

export function getRefreshmentResponse(optionId) {
  return (
    DEFAULT_FAMILY_DIALOGUE.refreshmentResponses[optionId] ||
    DEFAULT_FAMILY_DIALOGUE.refreshmentResponses.none
  )
}

export function getFamilyDialogue(overrides = null) {
  if (!overrides || typeof overrides !== 'object') return DEFAULT_FAMILY_DIALOGUE
  return {
    ...DEFAULT_FAMILY_DIALOGUE,
    ...overrides,
    refreshmentResponses: {
      ...DEFAULT_FAMILY_DIALOGUE.refreshmentResponses,
      ...(overrides.refreshmentResponses || {}),
    },
  }
}
