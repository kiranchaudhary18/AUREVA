import { useCallback, useEffect, useRef, useState } from 'react'
import { getFurnitureAssetById } from '../constants/furnitureAssets'

/**
 * Manages single-item interactive 3D furniture selection and hover state,
 * synchronized with the active room so stale selections clear automatically
 * when switching rooms or returning to the dollhouse overview — while still
 * allowing furniture selection directly in overview mode.
 */
export function useFurnitureSelection(activeRoomId = null) {
  const [selectedFurnitureId, setSelectedFurnitureId] = useState(null)
  const [selectedRoomId, setSelectedRoomId] = useState(null)
  const [hoveredFurnitureId, setHoveredFurnitureId] = useState(null)
  const prevActiveRoomIdRef = useRef(activeRoomId)
  const selectedRoomIdRef = useRef(null)

  useEffect(() => {
    selectedRoomIdRef.current = selectedRoomId
  }, [selectedRoomId])

  // Clear selection ONLY when activeRoomId actually transitions (e.g., returning
  // to overview or entering a different room), never when clicking a piece in overview.
  useEffect(() => {
    const prevRoomId = prevActiveRoomIdRef.current
    prevActiveRoomIdRef.current = activeRoomId
    if (prevRoomId === activeRoomId) return

    if (!activeRoomId) {
      setSelectedFurnitureId(null)
      setSelectedRoomId(null)
      setHoveredFurnitureId(null)
      return
    }
    if (selectedRoomIdRef.current && selectedRoomIdRef.current !== activeRoomId) {
      setSelectedFurnitureId(null)
      setSelectedRoomId(null)
    }
    setHoveredFurnitureId(null)
  }, [activeRoomId])

  const selectFurniture = useCallback((asset) => {
    if (!asset || asset.isInteractive === false) return
    const fId = asset.furnitureId || asset.id
    setSelectedFurnitureId(fId)
    setSelectedRoomId(asset.roomId || null)
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedFurnitureId(null)
    setSelectedRoomId(null)
  }, [])

  const handleFurnitureHoverChange = useCallback((asset, isHovering) => {
    if (!asset || asset.isInteractive === false) return
    const fId = asset.furnitureId || asset.id
    if (isHovering) {
      setHoveredFurnitureId(fId)
      if (typeof document !== 'undefined') document.body.style.cursor = 'pointer'
    } else {
      setHoveredFurnitureId((prev) => (prev === fId ? null : prev))
      if (typeof document !== 'undefined') document.body.style.cursor = 'auto'
    }
  }, [])

  // Close selection on Escape key
  useEffect(() => {
    if (!selectedFurnitureId) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        clearSelection()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedFurnitureId, clearSelection])

  useEffect(() => {
    return () => {
      if (typeof document !== 'undefined') document.body.style.cursor = 'auto'
    }
  }, [])

  const selectedAsset = getFurnitureAssetById(selectedFurnitureId)

  return {
    selectedFurnitureId,
    selectedRoomId,
    hoveredFurnitureId,
    selectedAsset,
    selectFurniture,
    clearSelection,
    handleFurnitureHoverChange,
  }
}
