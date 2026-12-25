import { useCallback, useEffect, useRef, useState } from 'react'
import { VOICE_LANGUAGES } from '../constants/voiceConfig'

function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

/**
 * Browser Speech-to-Text input hook (Step 17).
 * - Never records or stores raw visitor audio.
 * - Supports Hindi (`hi-IN`) and English (`en-IN`) where supported by the browser.
 * - Surfaces clear permission denial / unsupported errors so text input fallback stays ready.
 */
export function useVoiceInput({ onTranscriptReady } = {}) {
  const ctor = getSpeechRecognitionCtor()
  const isSupported = Boolean(ctor)

  const [language, setLanguage] = useState(VOICE_LANGUAGES.ENGLISH)
  const [isListening, setIsListening] = useState(false)
  const [permissionState, setPermissionState] = useState(
    isSupported ? 'unknown' : 'unsupported',
  )
  const [interimTranscript, setInterimTranscript] = useState('')
  const [finalTranscript, setFinalTranscript] = useState('')
  const [error, setError] = useState('')

  const recognitionRef = useRef(null)
  const onReadyRef = useRef(onTranscriptReady)
  onReadyRef.current = onTranscriptReady

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop?.()
    } catch {
      // Ignore already-stopped errors
    }
    setIsListening(false)
    setInterimTranscript('')
  }, [])

  const startListening = useCallback(() => {
    const RecognitionCtor = getSpeechRecognitionCtor()
    if (!RecognitionCtor) {
      setPermissionState('unsupported')
      setError('Voice recognition is not supported in this browser. Please type your message below.')
      return false
    }

    setError('')
    setInterimTranscript('')
    setFinalTranscript('')

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {
          // Ignore cleanup errors
        }
      }

      const rec = new RecognitionCtor()
      rec.lang = language
      rec.continuous = false
      rec.interimResults = true
      rec.maxAlternatives = 1

      rec.onstart = () => {
        setIsListening(true)
        setPermissionState('granted')
      }

      rec.onresult = (event) => {
        let interim = ''
        let committed = ''
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const chunk = event.results[i][0]?.transcript || ''
          if (event.results[i].isFinal) {
            committed += chunk
          } else {
            interim += chunk
          }
        }
        setInterimTranscript(interim.trim())
        if (committed.trim()) {
          const text = committed.trim()
          setFinalTranscript(text)
          onReadyRef.current?.(text)
        }
      }

      rec.onerror = (event) => {
        const code = event?.error || ''
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setPermissionState('denied')
          setError(
            'Microphone access was denied. Enable mic permission in your browser settings or type your message below.',
          )
        } else if (code === 'no-speech') {
          setError('No speech detected. Please try again or type your message.')
        } else if (code === 'network') {
          setError('Voice recognition network error. You can continue typing below.')
        } else if (code !== 'aborted') {
          setError('Could not capture voice input. Please use text input instead.')
        }
        setIsListening(false)
        setInterimTranscript('')
      }

      rec.onend = () => {
        setIsListening(false)
        setInterimTranscript('')
      }

      recognitionRef.current = rec
      rec.start()
      return true
    } catch {
      setError('Unable to start microphone right now. Please type your message below.')
      setIsListening(false)
      return false
    }
  }, [language])

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort?.()
      } catch {
        // Ignore teardown errors
      }
    }
  }, [])

  return {
    isSupported,
    permissionState,
    language,
    setLanguage,
    isListening,
    interimTranscript,
    finalTranscript,
    error,
    startListening,
    stopListening,
    clearError: () => setError(''),
  }
}
