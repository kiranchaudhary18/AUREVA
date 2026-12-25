import { useCallback, useEffect, useRef, useState } from 'react'
import {
  buildExperienceSelectionRecord,
  canContinueExperience,
  createInitialExperienceState,
  EXPERIENCE_IDS,
  EXPERIENCE_STORAGE_KEY,
  getStageForExperience,
  sanitizeExperienceState,
  VISIT_STAGES,
} from '../constants/experienceConfig'
import { getHomeLayoutById, getHomeLayoutByType } from '../constants/homeLayouts'
import {
  buildCustomOptionalRoom,
  sanitizeOptionalRooms,
  sanitizeRoomDimensions,
} from '../constants/homeConfigurationConfig'

function readStoredExperienceState() {
  if (typeof window === 'undefined') return createInitialExperienceState()
  try {
    const raw = window.sessionStorage.getItem(EXPERIENCE_STORAGE_KEY)
    if (!raw) return createInitialExperienceState()
    const parsed = JSON.parse(raw)
    const clean = sanitizeExperienceState(parsed)
    return {
      ...clean,
      optionalRooms: sanitizeOptionalRooms(parsed?.optionalRooms),
      spaceVariant:
        typeof parsed?.spaceVariant === 'string' ? parsed.spaceVariant.slice(0, 48) : null,
      roomDimensions: sanitizeRoomDimensions(parsed?.roomDimensions),
      additionalRequirements:
        typeof parsed?.additionalRequirements === 'string'
          ? parsed.additionalRequirements.slice(0, 500)
          : '',
      customSpaceDescription:
        typeof parsed?.customSpaceDescription === 'string'
          ? parsed.customSpaceDescription.slice(0, 400)
          : '',
    }
  } catch {
    return createInitialExperienceState()
  }
}

function writeStoredExperienceState(state) {
  if (typeof window === 'undefined') return
  try {
    const record = buildExperienceSelectionRecord({
      experienceType: state.selectedExperience,
      customSpaceName: state.customSpaceName,
      selectedAt: state.selectedAt,
    })
    const minimal = {
      ...record,
      selectedExperience: record.experienceType,
      selectedHomeType: state.selectedHomeType,
      selectedLayoutId: state.selectedLayoutId,
      selectedRoom: state.selectedRoom,
      currentStage: state.currentStage,
      optionalRooms: sanitizeOptionalRooms(state.optionalRooms),
      spaceVariant: state.spaceVariant || null,
      roomDimensions: sanitizeRoomDimensions(state.roomDimensions),
      additionalRequirements: String(state.additionalRequirements || '').slice(0, 500),
      customSpaceDescription: String(state.customSpaceDescription || '').slice(0, 400),
    }
    window.sessionStorage.setItem(EXPERIENCE_STORAGE_KEY, JSON.stringify(minimal))
  } catch {
    // Ignore storage quota or privacy-mode restrictions
  }
}

/**
 * Central state manager for the Virtual Home Visit journey (Step 2 upgraded):
 * - Separates card selection (`chooseExperience`) from navigation (`continueFromSelection`).
 * - Stores `selectedExperience`, `customSpaceName`, `selectedAt`, `selectedHomeType`, `currentStage`.
 * - Persists minimal, non-sensitive identifiers in sessionStorage.
 */
export function useExperienceState() {
  const [state, setState] = useState(() => ({
    optionalRooms: [],
    spaceVariant: null,
    roomDimensions: { length: '', width: '', height: '', unit: 'ft' },
    additionalRequirements: '',
    customSpaceDescription: '',
    ...readStoredExperienceState(),
  }))
  const [isTransitioning, setIsTransitioning] = useState(false)
  const navLockRef = useRef(false)
  const unlockTimerRef = useRef(null)

  useEffect(() => {
    writeStoredExperienceState(state)
  }, [state])

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
    }
  }, [])

  const acquireNavigationLock = useCallback((ms = 240) => {
    if (navLockRef.current) return false
    navLockRef.current = true
    setIsTransitioning(true)
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
    unlockTimerRef.current = setTimeout(() => {
      navLockRef.current = false
      setIsTransitioning(false)
      unlockTimerRef.current = null
    }, ms)
    return true
  }, [])

  const chooseExperience = useCallback(
    (experienceId) => {
      const nextStage = getStageForExperience(experienceId)
      if (nextStage === VISIT_STAGES.EXPERIENCE_SELECT) return false

      // "Other Space" stays on this screen so the user can enter a custom name and click Continue
      if (experienceId === EXPERIENCE_IDS.OTHER_SPACE) {
        setState((prev) => ({
          ...prev,
          selectedExperience: experienceId,
          selectedAt: new Date().toISOString(),
        }))
        return true
      }

      // The other 5 options advance immediately without requiring a separate Continue click
      if (!acquireNavigationLock()) return false
      setState((prev) => ({
        ...prev,
        selectedExperience: experienceId,
        customSpaceName: '',
        selectedAt: new Date().toISOString(),
        currentStage: nextStage,
      }))
      return true
    },
    [acquireNavigationLock],
  )

  const setCustomSpaceName = useCallback((value) => {
    const safe = String(value || '').slice(0, 60)
    setState((prev) => ({
      ...prev,
      selectedExperience: EXPERIENCE_IDS.OTHER_SPACE,
      customSpaceName: safe,
      selectedAt: prev.selectedAt || new Date().toISOString(),
    }))
  }, [])

  const continueFromSelection = useCallback(() => {
    if (!canContinueExperience(state.selectedExperience, state.customSpaceName)) {
      return false
    }
    const nextStage = getStageForExperience(state.selectedExperience)
    if (nextStage === VISIT_STAGES.EXPERIENCE_SELECT) return false
    if (!acquireNavigationLock()) return false

    setState((prev) => ({
      ...prev,
      selectedAt: prev.selectedAt || new Date().toISOString(),
      currentStage: nextStage,
    }))
    return true
  }, [acquireNavigationLock, state.customSpaceName, state.selectedExperience])

  // Direct select+navigate helper preserved for backward compatibility
  const selectExperience = useCallback(
    (experienceId) => {
      const nextStage = getStageForExperience(experienceId)
      if (nextStage === VISIT_STAGES.EXPERIENCE_SELECT) return false
      if (!acquireNavigationLock()) return false
      setState((prev) => ({
        ...prev,
        selectedExperience: experienceId,
        selectedAt: new Date().toISOString(),
        currentStage:
          experienceId === EXPERIENCE_IDS.OTHER_SPACE &&
          !canContinueExperience(experienceId, prev.customSpaceName)
            ? VISIT_STAGES.EXPERIENCE_SELECT
            : nextStage,
      }))
      return true
    },
    [acquireNavigationLock],
  )

  const goBackToSelection = useCallback(() => {
    if (!acquireNavigationLock(200)) return false
    setState((prev) => ({
      ...prev,
      currentStage: VISIT_STAGES.EXPERIENCE_SELECT,
    }))
    return true
  }, [acquireNavigationLock])

  const openFreeExplore = useCallback(() => {
    if (!acquireNavigationLock(240)) return false
    setState((prev) => ({
      ...prev,
      currentStage: VISIT_STAGES.FREE_EXPLORE,
    }))
    return true
  }, [acquireNavigationLock])

  const setHomeType = useCallback((homeType) => {
    const layout = getHomeLayoutByType(homeType)
    setState((prev) => ({
      ...prev,
      selectedHomeType: layout ? layout.homeType : homeType || null,
      selectedLayoutId: layout ? layout.layoutId : null,
    }))
  }, [])

  const selectHomeLayout = useCallback((layoutIdOrType) => {
    const layout =
      getHomeLayoutById(layoutIdOrType) || getHomeLayoutByType(layoutIdOrType)
    if (!layout) return false
    setState((prev) => ({
      ...prev,
      selectedHomeType: layout.homeType,
      selectedLayoutId: layout.layoutId,
    }))
    return true
  }, [])

  const confirmHomeSelection = useCallback(() => {
    const layout =
      getHomeLayoutById(state.selectedLayoutId) ||
      getHomeLayoutByType(state.selectedHomeType)
    if (!layout) return false
    if (!acquireNavigationLock(240)) return false
    setState((prev) => ({
      ...prev,
      selectedHomeType: layout.homeType,
      selectedLayoutId: layout.layoutId,
      currentStage: VISIT_STAGES.ENVIRONMENT_PREVIEW,
    }))
    return true
  }, [acquireNavigationLock, state.selectedHomeType, state.selectedLayoutId])

  const goBackToHomeConfig = useCallback(() => {
    if (!acquireNavigationLock(200)) return false
    setState((prev) => ({
      ...prev,
      currentStage:
        prev.selectedExperience && prev.selectedExperience !== EXPERIENCE_IDS.COMPLETE_HOME
          ? getStageForExperience(prev.selectedExperience)
          : VISIT_STAGES.HOME_CONFIG,
    }))
    return true
  }, [acquireNavigationLock])

  const setRoom = useCallback((roomId) => {
    setState((prev) => ({
      ...prev,
      selectedRoom: roomId || null,
    }))
  }, [])

  const toggleOptionalRoom = useCallback((roomDef) => {
    if (!roomDef?.roomId) return
    setState((prev) => {
      const current = Array.isArray(prev.optionalRooms) ? prev.optionalRooms : []
      const exists = current.some((r) => r.roomId === roomDef.roomId)
      const next = exists
        ? current.filter((r) => r.roomId !== roomDef.roomId)
        : [
            ...current,
            {
              roomId: roomDef.roomId,
              roomName: roomDef.roomName,
              roomType: roomDef.roomType || 'other-space',
              required: false,
            },
          ]
      return { ...prev, optionalRooms: next }
    })
  }, [])

  const addCustomOptionalRoom = useCallback((rawName) => {
    const built = buildCustomOptionalRoom(rawName)
    if (!built) return false
    setState((prev) => {
      const current = Array.isArray(prev.optionalRooms) ? prev.optionalRooms : []
      if (current.some((r) => r.roomId === built.roomId)) return prev
      return { ...prev, optionalRooms: [...current, built] }
    })
    return true
  }, [])

  const removeOptionalRoom = useCallback((roomId) => {
    setState((prev) => ({
      ...prev,
      optionalRooms: (Array.isArray(prev.optionalRooms) ? prev.optionalRooms : []).filter(
        (r) => r.roomId !== roomId,
      ),
    }))
  }, [])

  const setSpaceVariant = useCallback((variantId) => {
    setState((prev) => ({ ...prev, spaceVariant: variantId || null }))
  }, [])

  const setRoomDimensions = useCallback((partialDims) => {
    setState((prev) => ({
      ...prev,
      roomDimensions: {
        ...(prev.roomDimensions || { length: '', width: '', height: '', unit: 'ft' }),
        ...partialDims,
      },
    }))
  }, [])

  const setAdditionalRequirements = useCallback((text) => {
    setState((prev) => ({
      ...prev,
      additionalRequirements: String(text || '').slice(0, 500),
    }))
  }, [])

  const setCustomSpaceDescription = useCallback((text) => {
    setState((prev) => ({
      ...prev,
      customSpaceDescription: String(text || '').slice(0, 400),
    }))
  }, [])

  const confirmSpaceConfiguration = useCallback(() => {
    if (!acquireNavigationLock(240)) return false
    setState((prev) => ({
      ...prev,
      currentStage: VISIT_STAGES.ENVIRONMENT_PREVIEW,
    }))
    return true
  }, [acquireNavigationLock])

  const setStage = useCallback((stage) => {
    setState((prev) =>
      sanitizeExperienceState({
        ...prev,
        currentStage: stage,
      }),
    )
  }, [])

  const resetExperience = useCallback(() => {
    const fresh = createInitialExperienceState()
    setState(fresh)
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(EXPERIENCE_STORAGE_KEY)
      } catch {
        // Ignore storage errors
      }
    }
  }, [])

  return {
    ...state,
    isTransitioning,
    chooseExperience,
    setCustomSpaceName,
    continueFromSelection,
    selectExperience,
    goBackToSelection,
    goBackToHomeConfig,
    openFreeExplore,
    setHomeType,
    selectHomeLayout,
    confirmHomeSelection,
    confirmSpaceConfiguration,
    toggleOptionalRoom,
    addCustomOptionalRoom,
    removeOptionalRoom,
    setSpaceVariant,
    setRoomDimensions,
    setAdditionalRequirements,
    setCustomSpaceDescription,
    setRoom,
    setStage,
    resetExperience,
  }
}
