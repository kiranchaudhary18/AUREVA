import fs from 'fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { sanitizeSpeechText, synthesizeSpeechAudio } from '../src/services/ai/ttsService.js'
import { ttsRequestSchema } from '../src/validators/consultationValidator.js'
import { CHARACTER_STATES, CONSULTANT_CONFIG } from '../../Frontend/src/features/exploreHome/constants/characterConfig.js'
import {
  detectSpeechLanguage,
  inspectCharacterLipSyncSupport,
  resolveVoiceCharacterState,
  truncateForSpeech,
  VOICE_LANGUAGES,
} from '../../Frontend/src/features/exploreHome/constants/voiceConfig.js'

describe('AUREVA Virtual Home Visit – Step 17 Voice, Lip-Sync & Audio', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('detects Hindi (Devanagari & Hinglish) and English speech languages accurately', () => {
    expect(detectSpeechLanguage('नमस्ते मुझे सोफा चाहिए')).toBe(VOICE_LANGUAGES.HINDI)
    expect(detectSpeechLanguage('Mujhe beige sofa chahiye')).toBe(VOICE_LANGUAGES.HINDI)
    expect(detectSpeechLanguage('Show me a modern walnut coffee table')).toBe(VOICE_LANGUAGES.ENGLISH)
  })

  it('truncates long responses cleanly at sentence boundaries for TTS', () => {
    const longText = 'First sentence here. Second sentence follows nicely. ' + 'word '.repeat(220)
    const trimmed = truncateForSpeech(longText, 80)
    expect(trimmed.length).toBeLessThanOrEqual(80)
    expect(trimmed.endsWith('.')).toBe(true)

    const sanitized = sanitizeSpeechText('Hello\u0007 world  with   spaces', 100)
    expect(sanitized).toBe('Hello world with spaces')
  })

  it('maps voice lifecycle states to non-conflicting character animation states', () => {
    expect(resolveVoiceCharacterState({ isFarewell: true })).toBe(CHARACTER_STATES.FAREWELL)
    expect(resolveVoiceCharacterState({ isSpeaking: true, isListening: true })).toBe(CHARACTER_STATES.TALKING)
    expect(resolveVoiceCharacterState({ isThinking: true })).toBe(CHARACTER_STATES.THINKING)
    expect(resolveVoiceCharacterState({ isListening: true })).toBe(CHARACTER_STATES.LISTENING)
    expect(resolveVoiceCharacterState({ isConversationOpen: true })).toBe(CHARACTER_STATES.LISTENING)
    expect(resolveVoiceCharacterState({})).toBe(CHARACTER_STATES.GREETING)

    expect(CONSULTANT_CONFIG.clipAliases[CHARACTER_STATES.LISTENING]).toBeDefined()
    expect(CONSULTANT_CONFIG.clipAliases[CHARACTER_STATES.THINKING]).toBeDefined()
    expect(CONSULTANT_CONFIG.clipAliases[CHARACTER_STATES.FAREWELL]).toBeDefined()
  })

  it('honestly reports lip-sync capability based on actual morph targets', () => {
    const fallback = inspectCharacterLipSyncSupport([])
    expect(fallback.supportsLipSync).toBe(false)
    expect(fallback.mode).toBe('gesture-fallback')
    expect(fallback.notice).toMatch(/no facial morph targets/i)

    const rigged = inspectCharacterLipSyncSupport(['blink', 'viseme_aa', 'jawOpen'])
    expect(rigged.supportsLipSync).toBe(true)
    expect(rigged.mode).toBe('morph-target-visemes')
    expect(rigged.visemeTargets).toEqual(['viseme_aa', 'jawOpen'])
  })

  it('validates TTS payloads strictly and handles mocked OpenAI TTS + missing key fallback', async () => {
    const parsed = ttsRequestSchema.parse({
      text: 'Namaste! Welcome to AUREVA.',
      language: 'hi',
      apiKey: 'should-be-stripped',
    })
    expect(parsed.apiKey).toBeUndefined()
    expect(parsed.language).toBe('hi')

    expect(() => ttsRequestSchema.parse({ text: '' })).toThrow()

    const prevKey = process.env.OPENAI_API_KEY
    delete process.env.OPENAI_API_KEY
    const unconfigured = await synthesizeSpeechAudio({ text: 'Hello' })
    expect(unconfigured.ok).toBe(false)
    expect(unconfigured.reason).toBe('provider_not_configured')
    if (prevKey !== undefined) process.env.OPENAI_API_KEY = prevKey

    const fakeBytes = Uint8Array.from([73, 68, 51, 3, 0]).buffer
    const mockClient = {
      audio: {
        speech: {
          create: vi.fn().mockResolvedValue({
            arrayBuffer: vi.fn().mockResolvedValue(fakeBytes),
          }),
        },
      },
    }
    const okRes = await synthesizeSpeechAudio({
      text: 'Welcome to AUREVA Living Room.',
      language: 'en',
      openaiClientOverride: mockClient,
    })
    expect(okRes.ok).toBe(true)
    expect(okRes.provider).toBe('openai')
    expect(okRes.contentType).toBe('audio/mpeg')
    expect(okRes.buffer.length).toBe(5)

    const failingClient = {
      audio: {
        speech: {
          create: vi.fn().mockRejectedValue(new Error('Network down')),
        },
      },
    }
    const failRes = await synthesizeSpeechAudio({
      text: 'Hello',
      openaiClientOverride: failingClient,
    })
    expect(failRes.ok).toBe(false)
    expect(failRes.reason).toBe('provider_error')
  })

  it('mounts POST /api/ai/tts behind rate limiter and keeps navbar/footer isolated', () => {
    const routesSrc = fs.readFileSync('D:/AUREVA/backend/src/routes/consultationRoutes.js', 'utf8')
    expect(routesSrc).toContain("'/tts'")
    expect(routesSrc).toContain('consultationRateLimiter')

    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    expect(navSrc).not.toContain('/explore-home')
  })
})
