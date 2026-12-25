import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Optional, subtle Web Audio sound engine for AUREVA Explore Home (upgraded Step 17).
 * - Disabled by default (never autoplays loud unexpected audio).
 * - Synthesizes warm local cues for room transitions, furniture selection,
 *   placement confirmation, footsteps, door swing, and UI clicks.
 * - Includes master volume control (`0..1`) and graceful fallback if unsupported.
 */
export function useUISound() {
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [volume, setVolumeState] = useState(0.55)
  const audioCtxRef = useRef(null)
  const volumeRef = useRef(volume)
  volumeRef.current = volume

  const ensureContext = useCallback(() => {
    if (typeof window === 'undefined') return null
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx()
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {})
      }
      return audioCtxRef.current
    } catch {
      return null
    }
  }, [])

  const playTone = useCallback(
    (freq, duration = 0.085, gainPeak = 0.03, type = 'sine') => {
      if (!soundEnabled || volumeRef.current <= 0) return
      const ctx = ensureContext()
      if (!ctx) return
      try {
        const now = ctx.currentTime
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        const scaledPeak = Math.max(0.0002, gainPeak * volumeRef.current)
        osc.type = type
        osc.frequency.setValueAtTime(freq, now)
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.exponentialRampToValueAtTime(scaledPeak, now + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now)
        osc.stop(now + duration + 0.02)
      } catch {
        // Silently ignore audio errors
      }
    },
    [soundEnabled, ensureContext],
  )

  const playRoomSelect = useCallback(() => playTone(320, 0.16, 0.032), [playTone])
  const playFurnitureSelect = useCallback(() => playTone(440, 0.09, 0.024), [playTone])
  const playPlacementConfirm = useCallback(() => {
    playTone(260, 0.12, 0.035, 'triangle')
    setTimeout(() => playTone(392, 0.14, 0.022, 'sine'), 65)
  }, [playTone])
  const playFootstep = useCallback(() => playTone(115, 0.055, 0.022, 'triangle'), [playTone])
  const playDoorCue = useCallback(() => playTone(190, 0.22, 0.026, 'sine'), [playTone])
  const playSubtleClick = useCallback(() => playTone(520, 0.055, 0.018), [playTone])

  const setVolume = useCallback((val) => {
    setVolumeState(Math.max(0, Math.min(1, Number(val) || 0)))
  }, [])

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev
      if (next) ensureContext()
      return next
    })
  }, [ensureContext])

  useEffect(() => {
    return () => {
      try {
        audioCtxRef.current?.close?.()
      } catch {
        // Ignore cleanup errors
      }
    }
  }, [])

  return {
    soundEnabled,
    volume,
    setVolume,
    toggleSound,
    playRoomSelect,
    playFurnitureSelect,
    playPlacementConfirm,
    playFootstep,
    playDoorCue,
    playSubtleClick,
  }
}
