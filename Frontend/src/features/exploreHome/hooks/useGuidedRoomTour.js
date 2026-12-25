import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { buildTourStopsForLayout } from '../constants/roomTourConfig'

/**
 * Reusable room-by-room guided tour state controller (Step 11).
 * Tracks current room, completed/skipped rooms, remaining count, and delegates
 * 3D camera transitions cleanly via `onNavigateSceneRoom`.
 */
export function useGuidedRoomTour({
  homeType = '2bhk',
  preferences = {},
  onNavigateSceneRoom,
} = {}) {
  const stops = useMemo(
    () => buildTourStopsForLayout(homeType, preferences),
    [homeType, preferences],
  )

  const [isActive, setIsActive] = useState(false)
  const [isSummaryView, setIsSummaryView] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [visitedIds, setVisitedIds] = useState([])
  const [skippedIds, setSkippedIds] = useState([])

  const navLockRef = useRef(false)

  // Keep index valid if selected homeType changes
  useEffect(() => {
    if (currentIndex >= stops.length && stops.length > 0) {
      setCurrentIndex(0)
    }
  }, [currentIndex, stops.length])

  const activeStop = stops[currentIndex] || stops[0] || null

  const moveToIndex = useCallback(
    (nextIndex, { markCurrentVisited = true, markCurrentSkipped = false } = {}) => {
      if (navLockRef.current || stops.length === 0) return false
      const clamped = Math.max(0, Math.min(stops.length - 1, nextIndex))
      const currentStop = stops[currentIndex]

      if (currentStop) {
        if (markCurrentSkipped) {
          setSkippedIds((prev) =>
            prev.includes(currentStop.stopId) ? prev : [...prev, currentStop.stopId],
          )
        } else if (markCurrentVisited) {
          setVisitedIds((prev) =>
            prev.includes(currentStop.stopId) ? prev : [...prev, currentStop.stopId],
          )
          setSkippedIds((prev) => prev.filter((id) => id !== currentStop.stopId))
        }
      }

      navLockRef.current = true
      setTimeout(() => {
        navLockRef.current = false
      }, 240)

      setIsSummaryView(false)
      setCurrentIndex(clamped)
      const targetStop = stops[clamped]
      if (targetStop?.sceneRoomId) {
        onNavigateSceneRoom?.(targetStop.sceneRoomId)
      }
      return true
    },
    [currentIndex, onNavigateSceneRoom, stops],
  )

  const startTour = useCallback(() => {
    setIsActive(true)
    setIsSummaryView(false)
    const targetIdx = Math.min(currentIndex, Math.max(0, stops.length - 1))
    setCurrentIndex(targetIdx)
    const target = stops[targetIdx]
    if (target) {
      setVisitedIds((prev) =>
        prev.includes(target.stopId) ? prev : [...prev, target.stopId],
      )
      if (target.sceneRoomId) {
        onNavigateSceneRoom?.(target.sceneRoomId)
      }
    }
  }, [currentIndex, onNavigateSceneRoom, stops])

  const nextRoom = useCallback(() => {
    if (currentIndex >= stops.length - 1) {
      if (activeStop) {
        setVisitedIds((prev) =>
          prev.includes(activeStop.stopId) ? prev : [...prev, activeStop.stopId],
        )
      }
      setIsSummaryView(true)
      return true
    }
    return moveToIndex(currentIndex + 1, { markCurrentVisited: true })
  }, [activeStop, currentIndex, moveToIndex, stops.length])

  const previousRoom = useCallback(() => {
    if (isSummaryView) {
      setIsSummaryView(false)
      return true
    }
    if (currentIndex <= 0) return false
    return moveToIndex(currentIndex - 1, { markCurrentVisited: false })
  }, [currentIndex, isSummaryView, moveToIndex])

  const skipRoom = useCallback(() => {
    if (currentIndex >= stops.length - 1) {
      if (activeStop) {
        setSkippedIds((prev) =>
          prev.includes(activeStop.stopId) ? prev : [...prev, activeStop.stopId],
        )
      }
      setIsSummaryView(true)
      return true
    }
    return moveToIndex(currentIndex + 1, { markCurrentSkipped: true })
  }, [activeStop, currentIndex, moveToIndex, stops.length])

  const goToStop = useCallback(
    (stopId) => {
      const idx = stops.findIndex((s) => s.stopId === stopId)
      if (idx < 0) return false
      return moveToIndex(idx, { markCurrentVisited: true })
    },
    [moveToIndex, stops],
  )

  const returnToLivingRoom = useCallback(() => {
    const idx = stops.findIndex((s) => s.category === 'living')
    if (idx >= 0) {
      return moveToIndex(idx, { markCurrentVisited: false })
    }
    onNavigateSceneRoom?.('living-room')
    return true
  }, [moveToIndex, onNavigateSceneRoom, stops])

  const endTour = useCallback(() => {
    if (activeStop && !skippedIds.includes(activeStop.stopId)) {
      setVisitedIds((prev) =>
        prev.includes(activeStop.stopId) ? prev : [...prev, activeStop.stopId],
      )
    }
    setIsSummaryView(true)
  }, [activeStop, skippedIds])

  const collapseTour = useCallback(() => {
    setIsActive(false)
    setIsSummaryView(false)
  }, [])

  const remainingCount = useMemo(
    () =>
      stops.filter(
        (s) => !visitedIds.includes(s.stopId) && !skippedIds.includes(s.stopId),
      ).length,
    [skippedIds, stops, visitedIds],
  )

  return {
    stops,
    activeStop,
    currentIndex,
    visitedIds,
    skippedIds,
    remainingCount,
    isActive,
    isSummaryView,
    startTour,
    nextRoom,
    previousRoom,
    skipRoom,
    goToStop,
    returnToLivingRoom,
    endTour,
    collapseTour,
  }
}
