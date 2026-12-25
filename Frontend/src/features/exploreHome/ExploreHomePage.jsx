import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ExploreHomeCanvas } from './components/ExploreHomeCanvas'
import {
  ExploreHomeFallback,
  SceneErrorBoundary,
} from './components/ExploreHomeErrorBoundary'
import { ExploreHomeLoader } from './components/ExploreHomeLoader'
import { ExploreHomeOverlay } from './components/ExploreHomeOverlay'
import { DreamHomeCollectionProvider } from './context/DreamHomeCollectionContext'
import { VISIT_STAGES } from './constants/experienceConfig'
import { FAMILY_STATES, getRefreshmentResponse } from './constants/familyConfig'
import { useConversationFlow } from './hooks/useConversationFlow'
import { useGuidedRoomTour } from './hooks/useGuidedRoomTour'
import { useRoomArrangement } from './hooks/useRoomArrangement'
import { useDeviceQuality } from './hooks/useDeviceQuality'
import { useExperienceState } from './hooks/useExperienceState'
import { useExploreCamera } from './hooks/useExploreCamera'
import { useFurnitureSelection } from './hooks/useFurnitureSelection'
import { useUISound } from './hooks/useUISound'
import { useVoiceInput } from './hooks/useVoiceInput'
import { useVoiceOutput } from './hooks/useVoiceOutput'
import { resolveVoiceCharacterState } from './constants/voiceConfig'
import { isWebGLAvailable } from './utils/webglSupport'
import { ExperienceSelector } from './components/onboarding/ExperienceSelector'
import { ExperienceStagePlaceholder } from './components/onboarding/ExperienceStagePlaceholder'
import { HouseExteriorView } from './components/exterior/HouseExteriorView'
import { HomeConfigurator } from './components/onboarding/HomeConfigurator'
import { IndividualSpaceConfigurator } from './components/onboarding/IndividualSpaceConfigurator'
import { UnfurnishedEnvironmentView } from './components/environment/UnfurnishedEnvironmentView'
import { ProductComparisonModal } from './components/comparison/ProductComparisonModal'
import {
  buildCustomizationEntry,
  CUSTOMIZATION_STORAGE_KEY,
  sanitizeCustomizations,
} from './constants/customizationConfig'
import './styles/exploreHome.css'

function loadPersistedCustomizations() {
  try {
    const raw = window.sessionStorage.getItem(CUSTOMIZATION_STORAGE_KEY)
    if (!raw) return {}
    return sanitizeCustomizations(JSON.parse(raw))
  } catch {
    return {}
  }
}

function areCustomizationsEqual(a, b) {
  if (!a && !b) return true
  if (!a || !b) return false
  return (
    (a.selectedColor || '') === (b.selectedColor || '') &&
    (a.selectedMaterial || '') === (b.selectedMaterial || '') &&
    (a.selectedVariantId || null) === (b.selectedVariantId || null)
  )
}

/**
 * Full-viewport Interactive 3D Home Experience page (Step 5: room navigation & camera transitions).
 */
export function ExploreHomePage() {
  const {
    selectedExperience,
    customSpaceName,
    customSpaceDescription,
    selectedHomeType,
    selectedLayoutId,
    optionalRooms,
    spaceVariant,
    roomDimensions,
    additionalRequirements,
    currentStage,
    isTransitioning,
    chooseExperience,
    setCustomSpaceName,
    setCustomSpaceDescription,
    continueFromSelection,
    selectHomeLayout,
    toggleOptionalRoom,
    addCustomOptionalRoom,
    removeOptionalRoom,
    setSpaceVariant,
    setRoomDimensions,
    setAdditionalRequirements,
    confirmHomeSelection,
    confirmSpaceConfiguration,
    goBackToSelection,
    goBackToHomeConfig,
    openFreeExplore,
    setStage,
  } = useExperienceState()

  const {
    controlsRef,
    navigationMode,
    selectedRoomId,
    hoveredRoomId,
    playIntroReveal,
    selectRoom,
    goToOverview,
    goToPreviousRoom,
    goToNextRoom,
    handleRoomHoverChange,
  } = useExploreCamera()

  const {
    soundEnabled,
    volume: soundVolume,
    setVolume: setSoundVolume,
    toggleSound,
    playRoomSelect,
    playFurnitureSelect,
    playSubtleClick,
  } = useUISound()

  const voiceInput = useVoiceInput()
  const voiceOutput = useVoiceOutput()

  const { qualityPreset, cycleQuality } = useDeviceQuality()
  const arrangement = useRoomArrangement({
    layoutId: selectedLayoutId || 'default',
  })
  const conversation = useConversationFlow({
    homeExperienceType: selectedExperience,
  })

  const {
    selectedFurnitureId,
    hoveredFurnitureId,
    selectedAsset,
    selectFurniture,
    clearSelection: clearFurnitureSelection,
    handleFurnitureHoverChange,
  } = useFurnitureSelection(selectedRoomId)

  const [webglSupported, setWebglSupported] = useState(true)
  const [contextLost, setContextLost] = useState(false)
  const [isSceneReady, setIsSceneReady] = useState(false)
  const [isCollectionOpen, setIsCollectionOpen] = useState(false)
  const [isCatalogOpen, setIsCatalogOpen] = useState(false)
  const [furnitureCustomizations, setFurnitureCustomizations] = useState(
    loadPersistedCustomizations,
  )
  const [confirmedCustomizations, setConfirmedCustomizations] = useState(
    loadPersistedCustomizations,
  )
  const [customizationHistory, setCustomizationHistory] = useState({})
  const [isComparingOriginal, setIsComparingOriginal] = useState(false)
  const [comparisonState, setComparisonState] = useState({
    isOpen: false,
    roomId: 'living-room',
    baseProductSlug: null,
  })
  const [retryKey, setRetryKey] = useState(0)
  const [enteredFromExterior, setEnteredFromExterior] = useState(false)
  const [showFamily, setShowFamily] = useState(true)
  const [selectedRefreshment, setSelectedRefreshment] = useState(null)
  const [exploredRooms, setExploredRooms] = useState(() => {
    try {
      const raw = window.sessionStorage.getItem('aureva_explored_rooms')
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    if (!selectedRoomId) return
    setExploredRooms((prev) => {
      if (prev.includes(selectedRoomId)) return prev
      const next = [...prev, selectedRoomId]
      try {
        window.sessionStorage.setItem('aureva_explored_rooms', JSON.stringify(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }, [selectedRoomId])

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        CUSTOMIZATION_STORAGE_KEY,
        JSON.stringify(confirmedCustomizations),
      )
    } catch {
      // Ignore storage quota/privacy mode errors gracefully
    }
  }, [confirmedCustomizations])

  const furnitureCustomizationsRef = useRef(furnitureCustomizations)
  furnitureCustomizationsRef.current = furnitureCustomizations
  const confirmedCustomizationsRef = useRef(confirmedCustomizations)
  confirmedCustomizationsRef.current = confirmedCustomizations
  const customizationHistoryRef = useRef(customizationHistory)
  customizationHistoryRef.current = customizationHistory

  const handleCustomizeFurniture = useCallback((furnitureId, nextValues) => {
    if (!furnitureId) return
    setIsComparingOriginal(false)
    const previousEntry = furnitureCustomizationsRef.current[furnitureId] || null
    const entry = buildCustomizationEntry({
      furnitureId,
      productSlug: nextValues?.productSlug || previousEntry?.productSlug || '',
      selectedColor: nextValues?.selectedColor ?? previousEntry?.selectedColor ?? '',
      selectedMaterial:
        nextValues?.selectedMaterial ?? previousEntry?.selectedMaterial ?? '',
      selectedVariantId:
        nextValues?.selectedVariantId ?? previousEntry?.selectedVariantId ?? null,
      originalColor: nextValues?.originalColor ?? previousEntry?.originalColor ?? '',
      originalMaterial:
        nextValues?.originalMaterial ?? previousEntry?.originalMaterial ?? '',
    })
    setCustomizationHistory((hist) => ({
      ...hist,
      [furnitureId]: [...(hist[furnitureId] || []).slice(-14), previousEntry],
    }))
    setFurnitureCustomizations((prev) => ({
      ...prev,
      [furnitureId]: entry,
    }))
  }, [])

  const handleResetCustomization = useCallback((furnitureId) => {
    if (!furnitureId) return
    setIsComparingOriginal(false)
    const previousEntry = furnitureCustomizationsRef.current[furnitureId]
    if (previousEntry) {
      setCustomizationHistory((hist) => ({
        ...hist,
        [furnitureId]: [...(hist[furnitureId] || []).slice(-14), previousEntry],
      }))
    }
    setFurnitureCustomizations((prev) => {
      if (!(furnitureId in prev)) return prev
      const copy = { ...prev }
      delete copy[furnitureId]
      return copy
    })
    setConfirmedCustomizations((prev) => {
      if (!(furnitureId in prev)) return prev
      const copy = { ...prev }
      delete copy[furnitureId]
      return copy
    })
  }, [])

  const handleUndoCustomization = useCallback((furnitureId) => {
    if (!furnitureId) return
    setIsComparingOriginal(false)
    const stack = customizationHistoryRef.current[furnitureId] || []
    if (stack.length === 0) return
    const previousEntry = stack[stack.length - 1]
    setCustomizationHistory((hist) => ({
      ...hist,
      [furnitureId]: (hist[furnitureId] || []).slice(0, -1),
    }))
    setFurnitureCustomizations((prev) => {
      const copy = { ...prev }
      if (previousEntry) {
        copy[furnitureId] = previousEntry
      } else {
        delete copy[furnitureId]
      }
      return copy
    })
  }, [])

  const handleApplyCustomization = useCallback((furnitureId) => {
    if (!furnitureId) return
    setIsComparingOriginal(false)
    const entry = furnitureCustomizationsRef.current[furnitureId]
    setConfirmedCustomizations((prevConfirmed) => {
      const copy = { ...prevConfirmed }
      if (entry) {
        copy[furnitureId] = entry
      } else {
        delete copy[furnitureId]
      }
      return copy
    })
  }, [])

  const handleCancelCustomization = useCallback((furnitureId) => {
    if (!furnitureId) return
    setIsComparingOriginal(false)
    const restored = confirmedCustomizationsRef.current[furnitureId] || null
    setFurnitureCustomizations((prev) => {
      const copy = { ...prev }
      if (restored) {
        copy[furnitureId] = restored
      } else {
        delete copy[furnitureId]
      }
      return copy
    })
  }, [])

  const handleOpenComparison = useCallback(({ roomId, baseProductSlug }) => {
    setComparisonState({
      isOpen: true,
      roomId: roomId || 'living-room',
      baseProductSlug: baseProductSlug || null,
    })
  }, [])

  const handleCloseComparison = useCallback(() => {
    setComparisonState((prev) => ({ ...prev, isOpen: false }))
  }, [])

  const handleToggleCollection = useCallback(() => {
    setIsCollectionOpen((prev) => {
      const next = !prev
      if (next) {
        clearFurnitureSelection()
        setIsCatalogOpen(false)
      }
      return next
    })
  }, [clearFurnitureSelection])

  const handleToggleCatalog = useCallback(() => {
    setIsCatalogOpen((prev) => {
      const next = !prev
      if (next) {
        clearFurnitureSelection()
        setIsCollectionOpen(false)
      }
      return next
    })
  }, [clearFurnitureSelection])

  const handleSelectRoomWithSound = useCallback(
    (roomId) => {
      playRoomSelect()
      selectRoom(roomId)
    },
    [playRoomSelect, selectRoom],
  )

  const tour = useGuidedRoomTour({
    homeType: selectedHomeType || '2bhk',
    preferences: conversation.preferences,
    onNavigateSceneRoom: handleSelectRoomWithSound,
  })

  const handleGoOverviewWithSound = useCallback(() => {
    playSubtleClick()
    goToOverview()
  }, [playSubtleClick, goToOverview])

  const handleSelectFurnitureWithPanel = useCallback(
    (asset) => {
      playFurnitureSelect()
      setIsCollectionOpen(false)
      setIsCatalogOpen(false)
      setIsComparingOriginal(false)
      selectFurniture(asset)
    },
    [playFurnitureSelect, selectFurniture],
  )

  const handleVisualizeInRoom = useCallback(
    (asset) => {
      if (!asset) return
      setIsCatalogOpen(false)
      setIsCollectionOpen(false)
      setIsComparingOriginal(false)
      if (asset.roomId && asset.roomId !== selectedRoomId) {
        selectRoom(asset.roomId)
      }
      playFurnitureSelect()
      selectFurniture(asset)
    },
    [playFurnitureSelect, selectFurniture, selectRoom, selectedRoomId],
  )

  const activeFurnitureId = selectedAsset
    ? selectedAsset.furnitureId || selectedAsset.id
    : null

  const sceneFurnitureCustomizations = useMemo(() => {
    if (!isComparingOriginal || !activeFurnitureId) return furnitureCustomizations
    if (!(activeFurnitureId in furnitureCustomizations)) return furnitureCustomizations
    const copy = { ...furnitureCustomizations }
    delete copy[activeFurnitureId]
    return copy
  }, [activeFurnitureId, furnitureCustomizations, isComparingOriginal])

  const furnitureInteraction = useMemo(
    () => ({
      selectedFurnitureId,
      hoveredFurnitureId,
      furnitureCustomizations: sceneFurnitureCustomizations,
      arrangementOverrides: arrangement.overrides,
      removedFurnitureIds: arrangement.removedIds,
      invalidFurnitureId: arrangement.validationError?.furnitureId || null,
      onSelectFurniture: handleSelectFurnitureWithPanel,
      onFurnitureHoverChange: handleFurnitureHoverChange,
    }),
    [
      selectedFurnitureId,
      hoveredFurnitureId,
      sceneFurnitureCustomizations,
      arrangement.overrides,
      arrangement.removedIds,
      arrangement.validationError,
      handleSelectFurnitureWithPanel,
      handleFurnitureHoverChange,
    ],
  )

  useEffect(() => {
    setWebglSupported(isWebGLAvailable())
  }, [])

  const handleSceneReady = useCallback(() => {
    requestAnimationFrame(() => {
      setIsSceneReady(true)
      if (enteredFromExterior) {
        selectRoom('living-room')
      } else {
        // Trigger smooth one-shot cinematic zoom-out reveal
        playIntroReveal()
      }
    })
  }, [enteredFromExterior, playIntroReveal, selectRoom])

  const handleContextLost = useCallback(() => {
    setContextLost(true)
    setIsSceneReady(false)
  }, [])

  const handleRetry = useCallback(() => {
    setContextLost(false)
    setIsSceneReady(false)
    setWebglSupported(isWebGLAvailable())
    setRetryKey((prev) => prev + 1)
  }, [])

  const handleCycleQuality = useCallback(() => {
    setIsSceneReady(false)
    cycleQuality()
  }, [cycleQuality])

  const handleResetCamera = useCallback(() => {
    goToOverview()
  }, [goToOverview])

  const handleSelectRefreshment = useCallback((optionId) => {
    const response = getRefreshmentResponse(optionId)
    setSelectedRefreshment(response)
  }, [])

  const handleToggleFamily = useCallback(() => {
    setShowFamily((prev) => !prev)
  }, [])

  const familyHostState = !enteredFromExterior
    ? FAMILY_STATES.IDLE
    : selectedRefreshment?.showTrayProp
      ? FAMILY_STATES.SERVING
      : FAMILY_STATES.GREETING

  // Coordinate consultant gesture cleanly with voice & conversation state (zero conflicting animations)
  const consultantAnimState = resolveVoiceCharacterState({
    isSpeaking: Boolean(voiceOutput.isSpeaking && !voiceOutput.isPaused) || Boolean(conversation.isSpeaking),
    isListening: Boolean(voiceInput.isListening),
    isThinking: Boolean(conversation.isSendingMessage || voiceOutput.isLoading),
    isConversationOpen: Boolean(conversation.isOpen),
    isFarewell: false,
  })

  const handleBackToExperiences = useCallback(() => {
    clearFurnitureSelection()
    setIsCollectionOpen(false)
    setEnteredFromExterior(false)
    setSelectedRefreshment(null)
    conversation.closeConversation()
    goBackToSelection()
  }, [clearFurnitureSelection, conversation, goBackToSelection])

  const handleEnterLivingRoomArrival = useCallback(() => {
    setIsSceneReady(false)
    setEnteredFromExterior(true)
    setShowFamily(true)
    setSelectedRefreshment(null)
    openFreeExplore()
  }, [openFreeExplore])

  const handleReturnToExterior = useCallback(() => {
    clearFurnitureSelection()
    setIsCollectionOpen(false)
    setEnteredFromExterior(false)
    setSelectedRefreshment(null)
    setStage(VISIT_STAGES.EXTERIOR_VIEW)
  }, [clearFurnitureSelection, setStage])

  if (currentStage === VISIT_STAGES.EXPERIENCE_SELECT) {
    return (
      <DreamHomeCollectionProvider>
        <ExperienceSelector
          selectedExperience={selectedExperience}
          customSpaceName={customSpaceName}
          isTransitioning={isTransitioning}
          onChooseExperience={chooseExperience}
          onChangeCustomSpaceName={setCustomSpaceName}
          onContinue={continueFromSelection}
        />
      </DreamHomeCollectionProvider>
    )
  }

  if (currentStage === VISIT_STAGES.HOME_CONFIG) {
    return (
      <DreamHomeCollectionProvider>
        <HomeConfigurator
          selectedHomeType={selectedHomeType}
          selectedLayoutId={selectedLayoutId}
          optionalRooms={optionalRooms}
          roomDimensions={roomDimensions}
          additionalRequirements={additionalRequirements}
          isTransitioning={isTransitioning}
          onSelectLayout={selectHomeLayout}
          onToggleOptionalRoom={toggleOptionalRoom}
          onAddCustomOptionalRoom={addCustomOptionalRoom}
          onRemoveOptionalRoom={removeOptionalRoom}
          onChangeRoomDimensions={setRoomDimensions}
          onChangeAdditionalRequirements={setAdditionalRequirements}
          onConfirm={confirmHomeSelection}
          onBack={goBackToSelection}
        />
      </DreamHomeCollectionProvider>
    )
  }

  if (
    currentStage === VISIT_STAGES.OFFICE_CONFIG ||
    currentStage === VISIT_STAGES.LIVING_CONFIG ||
    currentStage === VISIT_STAGES.BEDROOM_CONFIG ||
    currentStage === VISIT_STAGES.DINING_CONFIG ||
    currentStage === VISIT_STAGES.CUSTOM_SPACE_CONFIG
  ) {
    return (
      <DreamHomeCollectionProvider>
        <IndividualSpaceConfigurator
          experienceType={selectedExperience}
          customSpaceName={customSpaceName}
          customSpaceDescription={customSpaceDescription}
          spaceVariant={spaceVariant}
          roomDimensions={roomDimensions}
          additionalRequirements={additionalRequirements}
          isTransitioning={isTransitioning}
          onSelectSpaceVariant={setSpaceVariant}
          onChangeCustomSpaceDescription={setCustomSpaceDescription}
          onChangeRoomDimensions={setRoomDimensions}
          onChangeAdditionalRequirements={setAdditionalRequirements}
          onConfirm={confirmSpaceConfiguration}
          onBack={goBackToSelection}
        />
      </DreamHomeCollectionProvider>
    )
  }

  if (currentStage === VISIT_STAGES.ENVIRONMENT_PREVIEW) {
    return (
      <DreamHomeCollectionProvider>
        <UnfurnishedEnvironmentView
          experienceType={selectedExperience}
          homeType={selectedHomeType}
          layoutId={selectedLayoutId}
          optionalRooms={optionalRooms}
          spaceVariant={spaceVariant}
          customSpaceName={customSpaceName}
          roomDimensions={roomDimensions}
          onBackToConfig={goBackToHomeConfig}
        />
      </DreamHomeCollectionProvider>
    )
  }

  if (currentStage === VISIT_STAGES.EXTERIOR_VIEW) {
    return (
      <DreamHomeCollectionProvider>
        <HouseExteriorView
          selectedHomeType={selectedHomeType}
          selectedLayoutId={selectedLayoutId}
          onBackToHomeConfig={goBackToHomeConfig}
          onEnterLivingRoomArrival={handleEnterLivingRoomArrival}
        />
      </DreamHomeCollectionProvider>
    )
  }

  if (currentStage !== VISIT_STAGES.FREE_EXPLORE) {
    return (
      <DreamHomeCollectionProvider>
        <ExperienceStagePlaceholder
          selectedExperience={selectedExperience}
          customSpaceName={customSpaceName}
          isTransitioning={isTransitioning}
          onBack={goBackToSelection}
          onOpenFreeExplore={openFreeExplore}
        />
      </DreamHomeCollectionProvider>
    )
  }

  if (!webglSupported) {
    return (
      <ExploreHomeFallback
        title="WebGL Not Supported"
        message="Your device or browser does not support WebGL required for the 3D home experience. You can still browse our full collection in the Shop."
      />
    )
  }

  if (contextLost) {
    return (
      <ExploreHomeFallback
        title="3D Graphics Context Paused"
        message="The graphics context was interrupted. Click retry to reload your 3D room view."
        onRetry={handleRetry}
      />
    )
  }

  return (
    <DreamHomeCollectionProvider>
      <main className="explore-home-stage" aria-label="AUREVA Interactive 3D Home">
        <SceneErrorBoundary onRetry={handleRetry}>
          <ExploreHomeCanvas
            key={`${retryKey}-${qualityPreset.id}`}
            controlsRef={controlsRef}
            qualityPreset={qualityPreset}
            navigationMode={navigationMode}
            selectedRoomId={selectedRoomId}
            hoveredRoomId={hoveredRoomId}
            onSelectRoom={handleSelectRoomWithSound}
            onRoomHoverChange={handleRoomHoverChange}
            furnitureInteraction={furnitureInteraction}
            onClearFurnitureSelection={clearFurnitureSelection}
            onSceneReady={handleSceneReady}
            onContextLost={handleContextLost}
            showConsultantInLivingRoom={enteredFromExterior || conversation.isOpen}
            consultantAnimState={consultantAnimState}
            showFamilyMembers={enteredFromExterior && showFamily}
            familyHostState={familyHostState}
            refreshmentSelection={selectedRefreshment}
            selectedHomeType={selectedHomeType}
            activeTourSceneRoomId={
              tour.isActive && !tour.isSummaryView
                ? tour.activeStop?.sceneRoomId || null
                : null
            }
          />
        </SceneErrorBoundary>

        <ExploreHomeOverlay
          navigationMode={navigationMode}
          selectedRoomId={selectedRoomId}
          selectedFurnitureAsset={selectedAsset}
          activeCustomization={
            activeFurnitureId ? furnitureCustomizations[activeFurnitureId] || null : null
          }
          isComparingOriginal={isComparingOriginal}
          onToggleCompareOriginal={setIsComparingOriginal}
          canUndoCustomization={
            activeFurnitureId
              ? (customizationHistory[activeFurnitureId]?.length || 0) > 0
              : false
          }
          onUndoCustomization={() =>
            activeFurnitureId && handleUndoCustomization(activeFurnitureId)
          }
          hasUnappliedChanges={
            activeFurnitureId
              ? !areCustomizationsEqual(
                  furnitureCustomizations[activeFurnitureId] || null,
                  confirmedCustomizations[activeFurnitureId] || null,
                )
              : false
          }
          onApplyCustomization={handleApplyCustomization}
          onCancelCustomization={handleCancelCustomization}
          onOpenComparison={handleOpenComparison}
          onCustomizeFurniture={handleCustomizeFurniture}
          onResetCustomization={handleResetCustomization}
          isCollectionOpen={isCollectionOpen}
          qualityPreset={qualityPreset}
          onCycleQuality={handleCycleQuality}
          soundEnabled={soundEnabled}
          soundVolume={soundVolume}
          onSoundVolumeChange={setSoundVolume}
          onToggleSound={toggleSound}
          voiceInput={voiceInput}
          voiceOutput={voiceOutput}
          onToggleCollection={handleToggleCollection}
          onCloseCollection={() => setIsCollectionOpen(false)}
          onClearFurnitureSelection={clearFurnitureSelection}
          onSelectRoom={handleSelectRoomWithSound}
          onGoOverview={handleGoOverviewWithSound}
          onPrevRoom={goToPreviousRoom}
          onNextRoom={goToNextRoom}
          onResetCamera={handleResetCamera}
          onBackToExperiences={handleBackToExperiences}
          showArrivalWelcome={enteredFromExterior}
          selectedRefreshment={selectedRefreshment}
          showFamily={showFamily}
          onSelectRefreshment={handleSelectRefreshment}
          onToggleFamily={handleToggleFamily}
          onDismissArrivalWelcome={() => setEnteredFromExterior(false)}
          onReturnToExterior={handleReturnToExterior}
          conversation={conversation}
          tour={tour}
          selectedHomeType={selectedHomeType}
          exploredRooms={exploredRooms}
          isCatalogOpen={isCatalogOpen}
          onToggleCatalog={handleToggleCatalog}
          onCloseCatalog={() => setIsCatalogOpen(false)}
          onVisualizeInRoom={handleVisualizeInRoom}
          arrangement={arrangement}
        />
        <ProductComparisonModal
          key={`${comparisonState.roomId}-${comparisonState.baseProductSlug || 'all'}`}
          isOpen={comparisonState.isOpen}
          roomId={comparisonState.roomId}
          baseProductSlug={comparisonState.baseProductSlug}
          onPreviewInRoom={handleVisualizeInRoom}
          onClose={handleCloseComparison}
        />
        <ExploreHomeLoader isReady={isSceneReady} />
      </main>
    </DreamHomeCollectionProvider>
  )
}

export default ExploreHomePage
