import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Original self-contained Web Audio sound engine for the AUREVA Main Entrance (Step 5).
 * - Synthesizes a warm luxury two-tone doorbell chime ("ding-dong") and soft door-open cue.
 * - Requires user gesture (satisfied when clicking the doorbell / button).
 * - Prevents overlapping duplicate sounds via time-window locks.
 * - Respects mute/unmute toggle and disposes AudioContext cleanly on unmount.
 */
export function useEntranceAudio() {
  const [isMuted, setIsMuted] = useState(false)
  const ctxRef = useRef(null)
  const isMutedRef = useRef(false)
  const lastBellAtRef = useRef(0)
  const lastDoorAtRef = useRef(0)

  useEffect(() => {
    isMutedRef.current = isMuted
  }, [isMuted])

  const getContext = useCallback(() => {
    if (typeof window === 'undefined') return null
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    try {
      if (!ctxRef.current) {
        ctxRef.current = new AudioCtx()
      }
      if (ctxRef.current.state === 'suspended') {
        ctxRef.current.resume().catch(() => {})
      }
      return ctxRef.current
    } catch {
      return null
    }
  }, [])

  /**
   * Plays a warm architectural two-tone chime (E5 -> C5 with soft overtone shimmer).
   */
  const playDoorbell = useCallback(() => {
    if (isMutedRef.current) return false
    const nowMs = Date.now()
    if (nowMs - lastBellAtRef.current < 1600) return false // Prevent overlap
    lastBellAtRef.current = nowMs

    const ctx = getContext()
    if (!ctx) return false

    try {
      const t0 = ctx.currentTime + 0.02
      const playNote = (freq, startOffset, duration, peakGain) => {
        const start = t0 + startOffset
        // Fundamental tone
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, start)
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.018)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(start)
        osc.stop(start + duration + 0.04)

        // Subtle warm bell harmonic (2x)
        const over = ctx.createOscillator()
        const overGain = ctx.createGain()
        over.type = 'triangle'
        over.frequency.setValueAtTime(freq * 2.0, start)
        overGain.gain.setValueAtTime(0.0001, start)
        overGain.gain.exponentialRampToValueAtTime(peakGain * 0.22, start + 0.01)
        overGain.gain.exponentialRampToValueAtTime(0.0001, start + duration * 0.65)
        over.connect(overGain)
        overGain.connect(ctx.destination)
        over.start(start)
        over.stop(start + duration * 0.7)
      }

      playNote(659.25, 0.0, 0.95, 0.14) // E5 "Ding"
      playNote(523.25, 0.42, 1.3, 0.13) // C5 "Dong"
      return true
    } catch {
      return false
    }
  }, [getContext])

  /**
   * Plays a gentle latch click followed by a soft low filtered air/wood swing cue.
   */
  const playDoorOpen = useCallback(() => {
    if (isMutedRef.current) return false
    const nowMs = Date.now()
    if (nowMs - lastDoorAtRef.current < 1500) return false
    lastDoorAtRef.current = nowMs

    const ctx = getContext()
    if (!ctx) return false

    try {
      const t0 = ctx.currentTime + 0.02

      // Soft mechanical latch click
      const clickOsc = ctx.createOscillator()
      const clickGain = ctx.createGain()
      clickOsc.type = 'triangle'
      clickOsc.frequency.setValueAtTime(210, t0)
      clickOsc.frequency.exponentialRampToValueAtTime(92, t0 + 0.065)
      clickGain.gain.setValueAtTime(0.0001, t0)
      clickGain.gain.exponentialRampToValueAtTime(0.09, t0 + 0.006)
      clickGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.075)
      clickOsc.connect(clickGain)
      clickGain.connect(ctx.destination)
      clickOsc.start(t0)
      clickOsc.stop(t0 + 0.085)

      // Gentle filtered white noise breath representing heavy timber door swing
      const bufferLen = Math.floor(ctx.sampleRate * 0.85)
      const noiseBuf = ctx.createBuffer(1, bufferLen, ctx.sampleRate)
      const channel = noiseBuf.getChannelData(0)
      for (let i = 0; i < bufferLen; i += 1) {
        channel[i] = (Math.random() * 2 - 1) * 0.6
      }

      const noiseSrc = ctx.createBufferSource()
      noiseSrc.buffer = noiseBuf
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(280, t0 + 0.12)
      filter.frequency.linearRampToValueAtTime(190, t0 + 0.92)
      filter.Q.setValueAtTime(1.4, t0 + 0.12)

      const noiseGain = ctx.createGain()
      noiseGain.gain.setValueAtTime(0.0001, t0 + 0.1)
      noiseGain.gain.linearRampToValueAtTime(0.032, t0 + 0.34)
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.96)

      noiseSrc.connect(filter)
      filter.connect(noiseGain)
      noiseGain.connect(ctx.destination)
      noiseSrc.start(t0 + 0.1)
      noiseSrc.stop(t0 + 0.98)
      return true
    } catch {
      return false
    }
  }, [getContext])

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev
      if (!next) getContext()
      return next
    })
  }, [getContext])

  useEffect(() => {
    return () => {
      try {
        ctxRef.current?.close?.()
        ctxRef.current = null
      } catch {
        // Ignore cleanup errors
      }
    }
  }, [])

  return {
    isMuted,
    toggleMute,
    playDoorbell,
    playDoorOpen,
  }
}
