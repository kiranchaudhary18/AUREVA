import { useCallback, useState } from 'react'
import { QUALITY_ORDER, QUALITY_PRESETS } from '../constants/qualityConfig'

/**
 * Conservatively detects a sensible initial rendering quality tier without
 * assuming every mobile device is weak or every desktop is powerful.
 */
function detectInitialQualityKey() {
  if (typeof window === 'undefined') return 'balanced'

  const memory = Number(navigator.deviceMemory || 0)
  const cores = Number(navigator.hardwareConcurrency || 0)
  const isSmallViewport = window.innerWidth < 640
  const saveData = Boolean(navigator.connection?.saveData)

  if (saveData || (memory > 0 && memory <= 2) || (cores > 0 && cores <= 2)) {
    return 'performance'
  }

  if (isSmallViewport && (memory === 0 || memory <= 4)) {
    return 'performance'
  }

  if (memory >= 8 && cores >= 8 && window.innerWidth >= 1024) {
    return 'high'
  }

  return 'balanced'
}

export function useDeviceQuality() {
  const [qualityKey, setQualityKey] = useState(() => detectInitialQualityKey())

  const cycleQuality = useCallback(() => {
    setQualityKey((prev) => {
      const idx = QUALITY_ORDER.indexOf(prev)
      return QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length]
    })
  }, [])

  return {
    qualityKey,
    qualityPreset: QUALITY_PRESETS[qualityKey] || QUALITY_PRESETS.balanced,
    setQualityKey,
    cycleQuality,
  }
}
