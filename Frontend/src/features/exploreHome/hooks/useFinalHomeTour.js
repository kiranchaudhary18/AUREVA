import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  buildFinalSummaryApiPayload,
  buildFinalTourStops,
  buildTemplateDesignSummary,
  FINAL_TOUR_STORAGE_KEY,
} from '../constants/finalTourConfig'
import {
  downloadConsultationSummaryPdf,
  fetchConsultationSummary,
} from '../services/consultationAIService'

function readPersistedSummary() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(FINAL_TOUR_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/**
 * Orchestrates Step 16: Final Home Tour walkthrough, grounded AI/template
 * consultation summary, PDF download, and completion screen.
 */
export function useFinalHomeTour({
  selectedHomeType = null,
  exploredRooms = [],
  preferences = {},
  items = [],
  summary = null,
  liveProducts = {},
  onNavigateSceneRoom,
}) {
  const [isActive, setIsActive] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isSummaryOpen, setIsSummaryOpen] = useState(false)
  const [isCompletionOpen, setIsCompletionOpen] = useState(false)
  const [aiSummary, setAiSummary] = useState(() => readPersistedSummary()?.aiSummary || null)
  const [isLoadingSummary, setIsLoadingSummary] = useState(false)
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false)
  const [pdfError, setPdfError] = useState('')

  const stops = useMemo(
    () =>
      buildFinalTourStops({
        groups: summary?.groups || [],
        exploredRooms,
        liveProducts,
        preferences,
      }),
    [exploredRooms, liveProducts, preferences, summary?.groups],
  )

  const activeStop = stops[currentIndex] || stops[0] || null

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        FINAL_TOUR_STORAGE_KEY,
        JSON.stringify({ aiSummary, savedAt: new Date().toISOString() }),
      )
    } catch {
      // Ignore storage errors
    }
  }, [aiSummary])

  const loadSummary = useCallback(async () => {
    setIsLoadingSummary(true)
    setPdfError('')
    const fallback = buildTemplateDesignSummary({
      homeType: selectedHomeType,
      preferences,
      groups: summary?.groups || [],
      estimatedTotal: summary?.estimatedTotal || 0,
    })

    const payload = buildFinalSummaryApiPayload({
      homeType: selectedHomeType,
      exploredRooms,
      preferences,
      items,
    })

    const res = await fetchConsultationSummary(payload)
    if (res.ok && res.data) {
      setAiSummary(res.data)
    } else if (!res.canceled) {
      setAiSummary({ ...fallback, degraded: true })
    }
    setIsLoadingSummary(false)
  }, [exploredRooms, items, preferences, selectedHomeType, summary?.estimatedTotal, summary?.groups])

  const startFinalTour = useCallback(() => {
    setIsCompletionOpen(false)
    setIsSummaryOpen(false)
    setCurrentIndex(0)
    setIsActive(true)
    const first = stops[0]
    if (first?.roomId) onNavigateSceneRoom?.(first.roomId)
  }, [onNavigateSceneRoom, stops])

  const goToStop = useCallback(
    (index) => {
      if (stops.length === 0) return
      const clamped = Math.max(0, Math.min(stops.length - 1, index))
      setCurrentIndex(clamped)
      const target = stops[clamped]
      if (target?.roomId) onNavigateSceneRoom?.(target.roomId)
    },
    [onNavigateSceneRoom, stops],
  )

  const openSummary = useCallback(() => {
    setIsActive(false)
    setIsCompletionOpen(false)
    setIsSummaryOpen(true)
    loadSummary()
  }, [loadSummary])

  const nextStop = useCallback(() => {
    if (currentIndex >= stops.length - 1) {
      openSummary()
      return
    }
    goToStop(currentIndex + 1)
  }, [currentIndex, goToStop, openSummary, stops.length])

  const previousStop = useCallback(() => {
    if (currentIndex <= 0) return
    goToStop(currentIndex - 1)
  }, [currentIndex, goToStop])

  const openCompletion = useCallback(() => {
    setIsActive(false)
    setIsSummaryOpen(false)
    setIsCompletionOpen(true)
  }, [])

  const downloadPdf = useCallback(async () => {
    setIsDownloadingPdf(true)
    setPdfError('')
    const payload = buildFinalSummaryApiPayload({
      homeType: selectedHomeType,
      exploredRooms,
      preferences,
      items,
      summaryText: aiSummary?.summaryText || '',
    })
    const res = await downloadConsultationSummaryPdf(payload)
    setIsDownloadingPdf(false)
    if (!res.ok) {
      setPdfError(res.error || 'Could not download PDF summary.')
    }
    return res
  }, [aiSummary?.summaryText, exploredRooms, items, preferences, selectedHomeType])

  const exitFinalTour = useCallback(() => {
    setIsActive(false)
    setIsSummaryOpen(false)
    setIsCompletionOpen(false)
  }, [])

  return {
    stops,
    activeStop,
    currentIndex,
    isActive,
    isSummaryOpen,
    isCompletionOpen,
    aiSummary,
    isLoadingSummary,
    isDownloadingPdf,
    pdfError,
    startFinalTour,
    nextStop,
    previousStop,
    goToStop,
    openSummary,
    openCompletion,
    downloadPdf,
    exitFinalTour,
    setIsSummaryOpen,
    setIsCompletionOpen,
  }
}
