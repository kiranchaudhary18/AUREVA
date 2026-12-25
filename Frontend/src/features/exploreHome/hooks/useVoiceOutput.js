import { useCallback, useEffect, useRef, useState } from 'react'
import api from '../../../services/api'
import {
  detectSpeechLanguage,
  truncateForSpeech,
  VOICE_LANGUAGES,
} from '../constants/voiceConfig'

/**
 * Representative voice response engine (Step 17).
 * - Requests dynamic speech MP3 from backend `POST /api/ai/tts` (server-side API key).
 * - Seamlessly falls back to browser `window.speechSynthesis` if backend TTS returns 503.
 * - Strictly prevents overlapping audio by aborting previous fetches/playback on new speech.
 * - Supports Play/Pause/Resume, Stop, Replay, Mute, and Volume controls.
 */
export function useVoiceOutput({ initialVolume = 0.8 } = {}) {
  const [isLoading, setIsLoading] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolumeState] = useState(initialVolume)
  const [providerUsed, setProviderUsed] = useState('none')
  const [lastSpokenText, setLastSpokenText] = useState('')
  const [error, setError] = useState('')

  const audioRef = useRef(null)
  const objectUrlRef = useRef(null)
  const abortRef = useRef(null)
  const isMutedRef = useRef(isMuted)
  const volumeRef = useRef(volume)
  isMutedRef.current = isMuted
  volumeRef.current = volume

  const stop = useCallback(() => {
    try {
      abortRef.current?.abort?.()
    } catch {
      // Ignore abort errors
    }
    abortRef.current = null

    if (audioRef.current) {
      try {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      } catch {
        // Ignore media stop errors
      }
      audioRef.current = null
    }
    if (objectUrlRef.current) {
      try {
        URL.revokeObjectURL(objectUrlRef.current)
      } catch {
        // Ignore revoke errors
      }
      objectUrlRef.current = null
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // Ignore synthesis cancel errors
      }
    }
    setIsLoading(false)
    setIsSpeaking(false)
    setIsPaused(false)
  }, [])

  const speakWithBrowserFallback = useCallback((text, langCode) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setProviderUsed('none')
      setIsSpeaking(false)
      setError('Audio playback is unavailable in this browser; please read the reply text.')
      return false
    }

    try {
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(text)
      utter.lang = langCode || detectSpeechLanguage(text)
      utter.volume = isMutedRef.current ? 0 : Math.max(0, Math.min(1, volumeRef.current))
      utter.rate = 0.96

      const voices = window.speechSynthesis.getVoices?.() || []
      const match =
        voices.find((v) => v.lang?.toLowerCase() === utter.lang.toLowerCase()) ||
        voices.find((v) =>
          v.lang?.toLowerCase().startsWith(utter.lang.split('-')[0].toLowerCase()),
        )
      if (match) utter.voice = match

      utter.onstart = () => {
        setProviderUsed('browser-tts')
        setIsSpeaking(true)
        setIsPaused(false)
      }
      utter.onend = () => {
        setIsSpeaking(false)
        setIsPaused(false)
      }
      utter.onerror = () => {
        setIsSpeaking(false)
        setIsPaused(false)
      }

      window.speechSynthesis.speak(utter)
      return true
    } catch {
      setError('Browser voice playback could not start.')
      setIsSpeaking(false)
      return false
    }
  }, [])

  const speak = useCallback(
    async (rawText, preferredLang = null) => {
      const clean = truncateForSpeech(rawText, 880)
      if (!clean) return false

      stop()
      setError('')
      setLastSpokenText(clean)

      if (isMutedRef.current) {
        return false
      }

      const detectedLang = preferredLang || detectSpeechLanguage(clean)
      const shortLang = detectedLang === VOICE_LANGUAGES.HINDI ? 'hi' : 'en'

      const controller = new AbortController()
      abortRef.current = controller
      setIsLoading(true)

      try {
        const res = await api.post(
          '/ai/tts',
          { text: clean, language: shortLang },
          {
            responseType: 'blob',
            timeout: 16000,
            signal: controller.signal,
          },
        )
        if (controller.signal.aborted) return false

        const blob = new Blob([res.data], { type: 'audio/mpeg' })
        const url = URL.createObjectURL(blob)
        objectUrlRef.current = url

        const audio = new Audio(url)
        audio.volume = isMutedRef.current ? 0 : Math.max(0, Math.min(1, volumeRef.current))
        audioRef.current = audio

        audio.onplay = () => {
          setIsLoading(false)
          setIsSpeaking(true)
          setIsPaused(false)
          setProviderUsed('openai')
        }
        audio.onpause = () => {
          if (audio.currentTime > 0 && !audio.ended) {
            setIsPaused(true)
          }
        }
        audio.onended = () => {
          setIsSpeaking(false)
          setIsPaused(false)
        }
        audio.onerror = () => {
          setIsLoading(false)
          speakWithBrowserFallback(clean, detectedLang)
        }

        await audio.play()
        return true
      } catch (err) {
        if (controller.signal.aborted || err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
          return false
        }
        setIsLoading(false)
        return speakWithBrowserFallback(clean, detectedLang)
      }
    },
    [speakWithBrowserFallback, stop],
  )

  const pause = useCallback(() => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause()
      setIsPaused(true)
      return
    }
    if (typeof window !== 'undefined' && window.speechSynthesis?.speaking) {
      window.speechSynthesis.pause()
      setIsPaused(true)
    }
  }, [])

  const resume = useCallback(() => {
    if (audioRef.current && audioRef.current.paused) {
      audioRef.current.play().catch(() => {})
      setIsPaused(false)
      return
    }
    if (typeof window !== 'undefined' && window.speechSynthesis?.paused) {
      window.speechSynthesis.resume()
      setIsPaused(false)
    }
  }, [])

  const replay = useCallback(() => {
    if (!lastSpokenText) return
    speak(lastSpokenText)
  }, [lastSpokenText, speak])

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev
      if (audioRef.current) {
        audioRef.current.volume = next ? 0 : volumeRef.current
      }
      if (next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
        setIsSpeaking(false)
        setIsPaused(false)
      }
      return next
    })
  }, [])

  const setVolume = useCallback((nextVal) => {
    const clamped = Math.max(0, Math.min(1, Number(nextVal) || 0))
    setVolumeState(clamped)
    if (audioRef.current && !isMutedRef.current) {
      audioRef.current.volume = clamped
    }
  }, [])

  useEffect(() => stop, [stop])

  return {
    isLoading,
    isSpeaking,
    isPaused,
    isMuted,
    volume,
    providerUsed,
    lastSpokenText,
    error,
    speak,
    pause,
    resume,
    stop,
    replay,
    toggleMute,
    setVolume,
  }
}
