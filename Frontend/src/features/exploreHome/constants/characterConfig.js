/**
 * Centralized configuration for the AUREVA human representative character (Step 6).
 *
 * ASSET & LICENSE NOTE:
 * No external photoreal human GLB or Mixamo animation clip is currently bundled in
 * `Frontend/public/models/characters/`. Until a commercially licensed rigged humanoid
 * GLB (e.g., MIT-licensed Microsoft Rocketbox male smart-casual avatar or a licensed
 * Fab/Sketchfab GLB with baked Mixamo animations) is placed at `modelPath`,
 * `CharacterModel` gracefully renders a refined, realistically proportioned
 * articulated fallback figure using AUREVA's cream/beige/walnut/charcoal palette.
 *
 * Pure JS module (zero JSX/Three imports) for direct Node/Vitest validation.
 */

export const CHARACTER_STATES = Object.freeze({
  IDLE: 'idle',
  GREETING: 'greeting',
  WALKING: 'walking',
  LISTENING: 'listening',
  THINKING: 'thinking',
  TALKING: 'talking',
  GESTURING: 'gesturing',
  FAREWELL: 'farewell',
})

export const CONSULTANT_CONFIG = Object.freeze({
  id: 'aureva-consultant-01',
  name: 'AUREVA Design Consultant',
  role: 'Senior Interior Consultant',
  modelPath: null, // Drop-in: '/models/characters/aureva-consultant.glb'
  licenseStatus: 'procedural-fallback-active',
  expectedLicense: 'MIT / CC0 / Commercial Standard License (GLB + baked skeletal clips)',
  targetHeightMeters: 1.76,
  scale: [1, 1, 1],
  greetingDurationMs: 2600,
  // Common clip name aliases mapped automatically when a real rigged GLB is loaded
  clipAliases: Object.freeze({
    [CHARACTER_STATES.IDLE]: ['idle', 'standing_idle', 'breathe', 'breathing'],
    [CHARACTER_STATES.GREETING]: ['greeting', 'wave', 'waving', 'salute', 'welcome'],
    [CHARACTER_STATES.WALKING]: ['walk', 'walking', 'stride'],
    [CHARACTER_STATES.LISTENING]: ['listening', 'attentive', 'idle', 'standing_idle'],
    [CHARACTER_STATES.THINKING]: ['thinking', 'ponder', 'idle'],
    [CHARACTER_STATES.TALKING]: ['talk', 'talking', 'speaking', 'conversation'],
    [CHARACTER_STATES.GESTURING]: ['gesture', 'gesturing', 'point', 'explaining', 'hand_gesture'],
    [CHARACTER_STATES.FAREWELL]: ['farewell', 'goodbye', 'wave', 'greeting'],
  }),
  wardrobePalette: Object.freeze({
    blazer: '#A47C59', // Warm Walnut smart-casual blazer
    lapel: '#684B38', // Deep Walnut lapel & trim
    shirt: '#F4EFE6', // Warm Cream linen crew/collar shirt
    trousers: '#29251F', // Rich Charcoal tailored trousers
    shoes: '#473427', // Dark Walnut leather loafers
    skin: '#C89878', // Natural warm matte skin tone
    hair: '#2E241E', // Neat dark brown hair
    watch: '#B89768', // Subtle brushed brass wristwatch
  }),
})

/**
 * Matches a logical animation state to an actual clip name inside a loaded GLB.
 * Returns `null` honestly when no matching clip exists (never invents missing clips).
 */
export function resolveClipName(availableClipNames = [], targetState = CHARACTER_STATES.IDLE) {
  if (!Array.isArray(availableClipNames) || availableClipNames.length === 0) {
    return null
  }
  const aliases = CONSULTANT_CONFIG.clipAliases[targetState] || []
  const lowered = availableClipNames.map((n) => ({
    raw: n,
    lower: String(n).toLowerCase(),
  }))

  // Exact match first
  for (const alias of aliases) {
    const exact = lowered.find((c) => c.lower === alias)
    if (exact) return exact.raw
  }
  // Substring match fallback (e.g. "Armature|mixamo.com|Idle")
  for (const alias of aliases) {
    const partial = lowered.find((c) => c.lower.includes(alias))
    if (partial) return partial.raw
  }
  return null
}

/**
 * Computes doorway-safe local placement inside the HouseEntrance group so the
 * consultant stands accurately on the threshold floor without clipping the door,
 * jambs, or facade wall, facing smoothly toward the visitor camera.
 */
export function getConsultantPlacement(entrance, plinthHeight = 0.44) {
  const hingeSide = entrance?.hingeSide || 'left'
  // Offset slightly opposite the hinge so the consultant stands clear of the swinging door leaf
  const offsetX = hingeSide === 'left' ? 0.08 : -0.08
  return {
    position: [offsetX, plinthHeight, 0.34],
    rotationY: 0.14, // Gently angled toward the visitor camera slightly right of center
  }
}

/**
 * Checks whether the consultant should be revealed given the current entrance state.
 * Strictly hidden before the door reaches open state.
 */
export function shouldShowConsultant(entranceState) {
  return (
    entranceState === 'doorOpen' ||
    entranceState === 'readyForWelcome'
  )
}
