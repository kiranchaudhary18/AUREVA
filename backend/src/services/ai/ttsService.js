import OpenAI from 'openai'

const SUPPORTED_VOICES = new Set(['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'])

export function sanitizeSpeechText(raw = '', maxChars = 900) {
  const cleaned = String(raw || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (cleaned.length <= maxChars) return cleaned
  const slice = cleaned.slice(0, maxChars)
  const lastStop = Math.max(slice.lastIndexOf('.'), slice.lastIndexOf('?'), slice.lastIndexOf('!'))
  return lastStop > maxChars * 0.45 ? slice.slice(0, lastStop + 1) : slice
}

/**
 * Configurable server-side Text-to-Speech provider (Step 17).
 * - Keeps API credentials strictly server-side.
 * - Supports English and Hindi text naturally through OpenAI TTS when configured.
 * - Never returns fake unrelated audio clips when unconfigured — signals `provider_not_configured`
 *   so the frontend can fall back cleanly to browser Web Speech synthesis or text mode.
 * - Never logs sensitive conversation content.
 */
export async function synthesizeSpeechAudio({
  text,
  language = 'auto',
  voice = '',
  timeoutMs = 15000,
  openaiClientOverride = null,
}) {
  const cleanText = sanitizeSpeechText(text, 900)
  if (!cleanText) {
    return { ok: false, reason: 'empty_text', buffer: null }
  }

  const configuredProvider = String(process.env.TTS_PROVIDER || 'auto').toLowerCase()
  const apiKey = process.env.OPENAI_API_KEY || ''

  const shouldUseOpenAI =
    Boolean(openaiClientOverride) ||
    (configuredProvider !== 'none' && configuredProvider !== 'browser' && Boolean(apiKey))

  if (!shouldUseOpenAI) {
    return { ok: false, reason: 'provider_not_configured', buffer: null }
  }

  const model = process.env.TTS_MODEL || 'tts-1'
  const envVoice = String(process.env.TTS_VOICE || 'onyx').toLowerCase()
  const requestedVoice = String(voice || '').toLowerCase()
  const selectedVoice = SUPPORTED_VOICES.has(requestedVoice)
    ? requestedVoice
    : SUPPORTED_VOICES.has(envVoice)
      ? envVoice
      : 'onyx'

  const client =
    openaiClientOverride ||
    new OpenAI({
      apiKey,
      timeout: timeoutMs,
      maxRetries: 0,
    })

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    let response
    try {
      response = await client.audio.speech.create(
        {
          model,
          voice: selectedVoice,
          input: cleanText,
          response_format: 'mp3',
        },
        { signal: controller.signal },
      )
    } finally {
      clearTimeout(timer)
    }

    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    if (!buffer || buffer.length === 0) {
      return { ok: false, reason: 'empty_audio', buffer: null }
    }

    return {
      ok: true,
      provider: 'openai',
      model,
      voice: selectedVoice,
      language,
      contentType: 'audio/mpeg',
      buffer,
    }
  } catch (err) {
    const isTimeout = err?.name === 'AbortError' || /timeout|aborted/i.test(err?.message || '')
    return {
      ok: false,
      reason: isTimeout ? 'timeout' : 'provider_error',
      buffer: null,
    }
  }
}
