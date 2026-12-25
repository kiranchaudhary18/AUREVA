import { CHARACTER_STATES } from './characterConfig.js'

/**
 * Pure voice conversation configuration, language detection, speech-truncation,
 * animation state mapping, and honest lip-sync capability checker (Step 17).
 * Zero JSX/DOM/Three imports so rules are directly unit-testable in Node/Vitest.
 */

export const VOICE_STATES = Object.freeze({
  IDLE: 'idle',
  LISTENING: 'listening',
  PROCESSING: 'processing',
  SPEAKING: 'speaking',
  ERROR: 'error',
})

export const VOICE_LANGUAGES = Object.freeze({
  ENGLISH: 'en-IN',
  HINDI: 'hi-IN',
})

export const VISEME_TARGET_NAMES = Object.freeze([
  'viseme_aa',
  'viseme_ee',
  'viseme_oh',
  'viseme_ou',
  'mouthopen',
  'jawopen',
  'mouth_open',
])

export function detectSpeechLanguage(text = '') {
  const sample = String(text || '')
  if (/[\u0900-\u097F]/.test(sample)) return VOICE_LANGUAGES.HINDI
  if (
    /\b(namaste|mujhe|chahiye|mera|mere|ghar|kamra|aap|aapka|yeh|aur|mein|hai|hain|bahut|kitna|pasand|bilkul|sahi|humne|dekhiye)\b/i.test(
      sample,
    )
  ) {
    return VOICE_LANGUAGES.HINDI
  }
  return VOICE_LANGUAGES.ENGLISH
}

export function truncateForSpeech(raw = '', maxChars = 880) {
  const cleaned = String(raw || '').replace(/\s+/g, ' ').trim()
  if (cleaned.length <= maxChars) return cleaned
  const slice = cleaned.slice(0, maxChars)
  const stop = Math.max(slice.lastIndexOf('.'), slice.lastIndexOf('?'), slice.lastIndexOf('!'))
  return stop > maxChars * 0.45 ? slice.slice(0, stop + 1) : slice
}

/**
 * Maps live voice/dialogue lifecycle state cleanly to consultant character state,
 * preventing conflicting simultaneous animations.
 */
export function resolveVoiceCharacterState({
  isSpeaking = false,
  isListening = false,
  isThinking = false,
  isConversationOpen = false,
  isFarewell = false,
}) {
  if (isFarewell) return CHARACTER_STATES.FAREWELL
  if (isSpeaking) return CHARACTER_STATES.TALKING
  if (isThinking) return CHARACTER_STATES.THINKING
  if (isListening) return CHARACTER_STATES.LISTENING
  if (isConversationOpen) return CHARACTER_STATES.LISTENING
  return CHARACTER_STATES.GREETING
}

/**
 * Inspects a character model's morph target dictionary names honestly.
 * Never claims realistic lip-sync unless compatible viseme/mouth morph targets exist.
 */
export function inspectCharacterLipSyncSupport(morphTargetNames = []) {
  const safeNames = Array.isArray(morphTargetNames) ? morphTargetNames : []
  const matched = safeNames.filter((name) =>
    VISEME_TARGET_NAMES.some((target) => String(name).toLowerCase().includes(target)),
  )
  if (matched.length > 0) {
    return {
      supportsLipSync: true,
      mode: 'morph-target-visemes',
      visemeTargets: matched,
      notice: null,
    }
  }
  return {
    supportsLipSync: false,
    mode: 'gesture-fallback',
    visemeTargets: [],
    notice:
      'Active character model has no facial morph targets or viseme blend shapes; using synchronized talking gestures and head movement instead of simulated lip-sync.',
  }
}
