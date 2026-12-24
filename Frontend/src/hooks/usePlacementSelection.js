import { useCallback, useMemo, useState } from 'react'
import { isValidSelection } from '../utils/coordinateMapping'

export const SELECTION_FURNITURE_TYPES = [
  'Not decided yet',
  'Sofa',
  'Armchair',
  'Coffee Table',
  'Dining Table',
  'Bed',
  'Wardrobe',
  'Bookshelf',
  'Sideboard',
  'Floor Lamp',
  'Other Furniture',
]

/**
 * Manages multiple normalized furniture placement areas (rectangle & polygon)
 * along with drawing mode, active selection focus, and overlay visibility.
 */
export function usePlacementSelection() {
  const [selections, setSelections] = useState([])
  const [activeSelectionId, setActiveSelectionId] = useState(null)
  const [drawMode, setDrawMode] = useState('none') // 'none' | 'rectangle' | 'polygon'
  const [showSelections, setShowSelections] = useState(true)
  const [polygonDraftPoints, setPolygonDraftPoints] = useState([])
  const [selectionError, setSelectionError] = useState('')

  const createSelectionId = () =>
    `area-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

  const addSelection = useCallback(
    ({ selectionType, coordinates, areaName, furnitureType, placementInstructions }) => {
      let createdId = null
      setSelections((prev) => {
        const nextIndex = prev.length + 1
        createdId = createSelectionId()
        const candidate = {
          selectionId: createdId,
          areaName: areaName || `Area ${nextIndex}`,
          furnitureType: furnitureType || 'Not decided yet',
          selectionType,
          coordinates,
          placementInstructions: placementInstructions || '',
        }
        if (!isValidSelection(candidate)) {
          return prev
        }
        return [...prev, candidate]
      })

      if (createdId) {
        setActiveSelectionId(createdId)
        setSelectionError('')
        setShowSelections(true)
      }
      return createdId
    },
    [],
  )

  const updateSelection = useCallback((selectionId, patch) => {
    setSelections((prev) =>
      prev.map((item) =>
        item.selectionId === selectionId ? { ...item, ...patch } : item,
      ),
    )
    setSelectionError('')
  }, [])

  const deleteSelection = useCallback((selectionId) => {
    setSelections((prev) => prev.filter((item) => item.selectionId !== selectionId))
    setActiveSelectionId((prev) => (prev === selectionId ? null : prev))
    setSelectionError('')
  }, [])

  const clearAllSelections = useCallback(() => {
    setSelections([])
    setActiveSelectionId(null)
    setPolygonDraftPoints([])
    setDrawMode('none')
    setSelectionError('')
  }, [])

  const addPolygonPoint = useCallback((point) => {
    if (!point) return
    setPolygonDraftPoints((prev) => [...prev, point])
    setSelectionError('')
  }, [])

  const undoPolygonPoint = useCallback(() => {
    setPolygonDraftPoints((prev) => prev.slice(0, -1))
  }, [])

  const cancelPolygonDraft = useCallback(() => {
    setPolygonDraftPoints([])
    setDrawMode('none')
    setSelectionError('')
  }, [])

  const closePolygonDraft = useCallback(() => {
    if (polygonDraftPoints.length < 3) {
      setSelectionError('Add at least 3 points to complete a freeform area.')
      return false
    }
    addSelection({
      selectionType: 'polygon',
      coordinates: { points: polygonDraftPoints },
    })
    setPolygonDraftPoints([])
    setDrawMode('none')
    return true
  }, [polygonDraftPoints, addSelection])

  const changeDrawMode = useCallback((nextMode) => {
    setDrawMode((prev) => {
      const target = prev === nextMode ? 'none' : nextMode
      if (target !== 'polygon') {
        setPolygonDraftPoints([])
      }
      return target
    })
    setSelectionError('')
    if (nextMode !== 'none') {
      setShowSelections(true)
    }
  }, [])

  const validationIssues = useMemo(() => {
    const issues = []
    selections.forEach((sel, index) => {
      const label = sel.areaName || `Area ${index + 1}`
      if (!isValidSelection(sel)) {
        issues.push(`${label} has invalid coordinates.`)
      }
      if (!sel.furnitureType) {
        issues.push(`${label} needs a furniture type or "Not decided yet".`)
      }
    })
    return issues
  }, [selections])

  const hydrateSelections = useCallback((backendAreas = []) => {
    if (!Array.isArray(backendAreas)) {
      setSelections([])
      setActiveSelectionId(null)
      return
    }
    const hydrated = backendAreas
      .map((area) => ({
        selectionId: area.areaId || area.selectionId || createSelectionId(),
        areaName: area.areaName || 'Selected Area',
        furnitureType: area.furnitureType || 'Not decided yet',
        selectionType: area.selectionType,
        coordinates: area.coordinates,
        placementInstructions: area.placementInstructions || '',
      }))
      .filter(isValidSelection)
    setSelections(hydrated)
    setActiveSelectionId(hydrated[0]?.selectionId || null)
    setPolygonDraftPoints([])
    setDrawMode('none')
    setSelectionError('')
  }, [])

  const toBackendPlacements = useMemo(
    () =>
      selections.map((sel) => ({
        areaId: sel.selectionId,
        areaName: (sel.areaName || 'Selected Area').trim(),
        furnitureType: sel.furnitureType || 'Not decided yet',
        selectionType: sel.selectionType,
        coordinates: sel.coordinates,
        placementInstructions: (sel.placementInstructions || '').trim(),
      })),
    [selections],
  )

  return {
    selections,
    activeSelectionId,
    setActiveSelectionId,
    drawMode,
    setDrawMode: changeDrawMode,
    showSelections,
    setShowSelections,
    polygonDraftPoints,
    selectionError,
    setSelectionError,
    validationIssues,
    addSelection,
    updateSelection,
    deleteSelection,
    clearAllSelections,
    hydrateSelections,
    toBackendPlacements,
    addPolygonPoint,
    undoPolygonPoint,
    cancelPolygonDraft,
    closePolygonDraft,
  }
}
