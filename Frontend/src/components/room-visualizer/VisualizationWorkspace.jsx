import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { VISUALIZER_STEPS } from '../../data/roomVisualizerData'
import { useAuth } from '../../hooks/useAuth'
import { useFurnitureSelection } from '../../hooks/useFurnitureSelection'
import { usePlacementSelection } from '../../hooks/usePlacementSelection'
import { useRoomImage } from '../../hooks/useRoomImage'
import { useStore } from '../../hooks/useStore'
import { extractApiError } from '../../services/api'
import {
  createVisualizationDraft,
  deleteVersionRequest,
  fetchVisualizationById,
  removeRoomImageRequest,
  requestGuestPreview,
  requestVisualizationGeneration,
  saveFurnitureRequest,
  savePlacementsRequest,
  toggleVersionFavouriteRequest,
  updateVisualizationDraft,
  uploadRoomImageFile,
} from '../../services/visualizerService'
import { buildVisualizerPayload } from '../../utils/coordinateMapping'
import { Container } from '../common/Container'
import { PageLoader } from '../common/PageLoader'
import { FurnitureSelector } from './FurnitureSelector'
import { MyDesignsSection } from './MyDesignsSection'
import { RoomDescriptionInput } from './RoomDescriptionInput'
import { RoomImagePreview } from './RoomImagePreview'
import { RoomImageUploader } from './RoomImageUploader'
import { VisualizationResult } from './VisualizationResult'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function VisualizationWorkspace() {
  const { user } = useAuth()
  const isAuthenticated = Boolean(user)
  const { showToast } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const urlDesignId = searchParams.get('design') || null
  const workspaceTopRef = useRef(null)
  const savingRef = useRef(false)

  const [activeStep, setActiveStep] = useState(1)
  const [visualizationId, setVisualizationId] = useState(null)
  const [designTitle, setDesignTitle] = useState('Untitled Room Concept')
  const [roomType, setRoomType] = useState('living-room')
  const [furnitureTypes, setFurnitureTypes] = useState([])
  const [placementInstructions, setPlacementInstructions] = useState('')
  const [interiorStyle, setInteriorStyle] = useState('Modern Minimal')
  const [colorPreference, setColorPreference] = useState('Beige & Cream')

  const [generatedVersions, setGeneratedVersions] = useState([])
  const [activeVersion, setActiveVersion] = useState(null)
  const [isLoadingDesign, setIsLoadingDesign] = useState(Boolean(urlDesignId))
  const [loadError, setLoadError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const [isGenerating, setIsGenerating] = useState(false)
  const [generationNotice, setGenerationNotice] = useState('')
  const [generationError, setGenerationError] = useState('')
  const [historyRefreshToken, setHistoryRefreshToken] = useState(0)

  const selection = usePlacementSelection()
  const furniture = useFurnitureSelection()

  const handleImageReplaced = useCallback(() => {
    selection.clearAllSelections()
  }, [selection.clearAllSelections])

  const imageState = useRoomImage({
    onImageReplaced: handleImageReplaced,
    onNotify: showToast,
  })

  const scrollToWorkspaceTop = useCallback(() => {
    workspaceTopRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }, [])

  const applyVisualizationFromServer = useCallback(
    (viz) => {
      if (!viz) return
      setVisualizationId(viz.id)
      setDesignTitle(viz.title || 'Untitled Room Concept')
      if (viz.roomType) setRoomType(viz.roomType)
      setInteriorStyle(viz.interiorStyle || 'Modern Minimal')
      setColorPreference(viz.colorPreference || 'Beige & Cream')
      setPlacementInstructions(viz.placementInstructions || '')
      if (viz.originalImage?.url) {
        imageState.loadRemoteImage(viz.originalImage, viz.title)
      } else {
        imageState.removeImage()
      }
      selection.hydrateSelections(viz.placementAreas || [])
      furniture.hydrateFromBackend(viz.selectedFurniture || [])
      const versions = Array.isArray(viz.generatedVersions)
        ? viz.generatedVersions
        : []
      setGeneratedVersions(versions)
      setActiveVersion(versions[versions.length - 1] || null)
      setGenerationNotice('')
      setGenerationError('')
      setSaveError('')
    },
    // Stable callback helpers
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const resetToNewDesign = useCallback(() => {
    setVisualizationId(null)
    setSearchParams({}, { replace: true })
    setDesignTitle('Untitled Room Concept')
    setRoomType('living-room')
    setFurnitureTypes([])
    setInteriorStyle('Modern Minimal')
    setColorPreference('Beige & Cream')
    setPlacementInstructions('')
    imageState.removeImage()
    selection.clearAllSelections()
    furniture.clearSelections()
    setGeneratedVersions([])
    setActiveVersion(null)
    setGenerationNotice('')
    setGenerationError('')
    setSaveError('')
    setLoadError('')
    setActiveStep(1)
    scrollToWorkspaceTop()
  }, [setSearchParams, imageState, selection, furniture, scrollToWorkspaceTop])

  // Load saved visualization from MongoDB whenever ?design=<ID> changes (authenticated users only)
  useEffect(() => {
    if (!urlDesignId || !isAuthenticated) {
      setIsLoadingDesign(false)
      setLoadError('')
      return undefined
    }
    if (urlDesignId === visualizationId) {
      setIsLoadingDesign(false)
      return undefined
    }

    const controller = new AbortController()
    let active = true

    async function loadDesign() {
      setIsLoadingDesign(true)
      setLoadError('')
      try {
        const res = await fetchVisualizationById(urlDesignId, {
          signal: controller.signal,
        })
        if (!active) return
        const viz = res?.data?.visualization
        if (!viz) {
          setLoadError('Visualization design could not be found.')
          return
        }
        applyVisualizationFromServer(viz)
        if (viz.originalImage?.url && (viz.selectedFurniture?.length || 0) > 0) {
          setActiveStep(4)
        } else if (viz.originalImage?.url) {
          setActiveStep(2)
        } else {
          setActiveStep(1)
        }
      } catch (err) {
        if (!active) return
        setLoadError(
          extractApiError(
            err,
            'This room design was not found or you do not have access to view it.',
          ),
        )
      } finally {
        if (active) setIsLoadingDesign(false)
      }
    }

    loadDesign()
    return () => {
      active = false
      controller.abort()
    }
  }, [urlDesignId, user?.id, visualizationId, applyVisualizationFromServer])

  // Ensure a single MongoDB draft exists without creating duplicates on step changes
  const ensureDraftExists = useCallback(async () => {
    if (visualizationId) return visualizationId
    const res = await createVisualizationDraft({
      title: designTitle || 'Untitled Room Concept',
      roomType,
      interiorStyle,
      colorPreference,
      placementInstructions,
    })
    const createdId = res?.data?.visualization?.id
    if (!createdId) {
      throw new Error('Unable to create visualization draft.')
    }
    setVisualizationId(createdId)
    setSearchParams({ design: createdId }, { replace: true })
    setHistoryRefreshToken((n) => n + 1)
    return createdId
  }, [
    visualizationId,
    designTitle,
    roomType,
    interiorStyle,
    colorPreference,
    placementInstructions,
    setSearchParams,
  ])

  const uploadFileToCloudinary = useCallback(
    async (file) => {
      if (!file) return
      imageState.beginUpload()
      try {
        const targetId = await ensureDraftExists()
        const uploadRes = await uploadRoomImageFile(targetId, file, {
          onUploadProgress: (pct) => imageState.setUploadProgress(pct),
        })
        const data = uploadRes?.data
        if (data?.originalImage?.url) {
          imageState.applyUploadedImage(data.originalImage, {
            placementWarning: data.placementWarning || null,
          })
          setHistoryRefreshToken((n) => n + 1)
        }
      } catch (err) {
        const msg = extractApiError(
          err,
          'Unable to upload your room photo right now. You can retry anytime.',
        )
        imageState.setUploadFailed(msg)
        showToast(msg)
      }
    },
    [ensureDraftExists, imageState, showToast],
  )

  const handleSelectRoomFile = useCallback(
    async (file) => {
      const outcome = await imageState.selectFile(file)
      if (outcome.ok && isAuthenticated) {
        await uploadFileToCloudinary(file)
      }
    },
    [imageState, isAuthenticated, uploadFileToCloudinary],
  )

  const handleRetryUpload = useCallback(async () => {
    const file = imageState.lastFileRef.current
    if (file) {
      await uploadFileToCloudinary(file)
    }
  }, [imageState.lastFileRef, uploadFileToCloudinary])

  const handleRemoveRoomImage = useCallback(async () => {
    const currentId = visualizationId
    const hadRemote = Boolean(imageState.roomImage?.isRemote)
    imageState.removeImage()
    if (currentId && hadRemote) {
      try {
        await removeRoomImageRequest(currentId)
        setHistoryRefreshToken((n) => n + 1)
        showToast('Room photo removed from your account')
      } catch (err) {
        showToast(extractApiError(err, 'Removed locally; storage cleanup pending.'))
      }
    }
  }, [visualizationId, imageState, showToast])

  // Unassign any furniture whose placement area was removed
  useEffect(() => {
    furniture.pruneRemovedPlacementAreas(
      selection.selections.map((s) => s.selectionId),
    )
  }, [selection.selections, furniture.pruneRemovedPlacementAreas])

  const handleToggleFurnitureType = useCallback((typeId) => {
    setFurnitureTypes((prev) =>
      prev.includes(typeId)
        ? prev.filter((item) => item !== typeId)
        : [...prev, typeId],
    )
  }, [])

  const runSave = useCallback(async (fn) => {
    if (savingRef.current) return false
    savingRef.current = true
    setIsSaving(true)
    setSaveError('')
    try {
      await fn()
      setHistoryRefreshToken((n) => n + 1)
      return true
    } catch (err) {
      const msg = extractApiError(err, 'Unable to save your changes. Please try again.')
      setSaveError(msg)
      showToast(msg)
      return false
    } finally {
      savingRef.current = false
      setIsSaving(false)
    }
  }, [showToast])

  const saveStep1Preferences = async () => {
    if (!isAuthenticated) {
      setActiveStep(2)
      scrollToWorkspaceTop()
      return
    }
    const ok = await runSave(async () => {
      const id = await ensureDraftExists()
      await updateVisualizationDraft(id, {
        title: designTitle || 'Untitled Room Concept',
        roomType,
        interiorStyle,
        colorPreference,
        placementInstructions,
      })
    })
    if (ok) {
      setActiveStep(2)
      scrollToWorkspaceTop()
    }
  }

  const saveStep2Placements = async () => {
    if (!isAuthenticated) {
      setActiveStep(3)
      scrollToWorkspaceTop()
      return
    }
    const ok = await runSave(async () => {
      const id = await ensureDraftExists()
      await savePlacementsRequest(id, selection.toBackendPlacements)
    })
    if (ok) {
      setActiveStep(3)
      scrollToWorkspaceTop()
    }
  }

  const saveStep3Furniture = async () => {
    if (!isAuthenticated) {
      setActiveStep(4)
      scrollToWorkspaceTop()
      return
    }
    const ok = await runSave(async () => {
      const id = await ensureDraftExists()
      // Ensure latest placements exist on backend before referencing area IDs
      await savePlacementsRequest(id, selection.toBackendPlacements)
      const res = await saveFurnitureRequest(id, furniture.toApiFurniturePayload)
      if (res?.data?.visualization) {
        furniture.hydrateFromBackend(res.data.visualization.selectedFurniture || [])
      }
    })
    if (ok) {
      setActiveStep(4)
      scrollToWorkspaceTop()
    }
  }

  const handleRemoveFurnitureStep4 = async (selectionKey) => {
    const remaining = furniture.selectedItems.filter(
      (item) => item.selectionKey !== selectionKey,
    )
    furniture.removeSelection(selectionKey)
    if (!visualizationId) return
    try {
      const nextPayload = remaining.map((item) => ({
        productId: item.productId,
        selectedVariantId: item.selectedVariantId || null,
        selectedColor: item.selectedColor || '',
        selectedMaterial: item.selectedMaterial || '',
        assignedPlacementAreaId: item.placementAreaId || null,
        quantity: Math.max(1, Number(item.quantity) || 1),
      }))
      const res = await saveFurnitureRequest(visualizationId, nextPayload)
      if (res?.data?.visualization) {
        furniture.hydrateFromBackend(res.data.visualization.selectedFurniture || [])
      }
      setHistoryRefreshToken((n) => n + 1)
    } catch (err) {
      showToast(extractApiError(err, 'Removed locally; save Step 3 to sync changes.'))
    }
  }

  const handleRenameDesign = async (nextTitle) => {
    setDesignTitle(nextTitle)
    if (!visualizationId) return
    await runSave(async () => {
      await updateVisualizationDraft(visualizationId, { title: nextTitle })
      showToast('Design name saved')
    })
  }

  const handleRequestGeneration = async () => {
    if (isGenerating) return
    setIsGenerating(true)
    setGenerationError('')
    setGenerationNotice('')
    try {
      // Guest mode: stateless real AI preview (no login / no MongoDB / no Cloudinary needed)
      if (!isAuthenticated) {
        const roomFile = imageState.lastFileRef.current
        if (!roomFile) {
          setGenerationError('Please upload your room photo again before generating a preview.')
          return
        }
        const formData = new FormData()
        formData.append('image', roomFile)
        formData.append('roomType', roomType)
        formData.append('interiorStyle', interiorStyle)
        formData.append('colorPreference', colorPreference)
        formData.append('placementInstructions', placementInstructions)
        formData.append('placementAreas', JSON.stringify(selection.toBackendPlacements))
        formData.append('selectedFurniture', JSON.stringify(furniture.toApiFurniturePayload))

        const res = await requestGuestPreview(formData)
        const data = res?.data
        if (data?.available && data?.generatedImageUrl) {
          const guestVer = {
            versionId: `guest-${Date.now().toString(36)}`,
            generatedImageUrl: data.generatedImageUrl,
            provider: data.provider,
            model: data.model,
            status: 'completed',
            promptMetadata: { interiorStyle, colorPreference },
            selectedProducts: furniture.toApiFurniturePayload,
            isFavourite: false,
            createdAt: new Date().toISOString(),
          }
          setGeneratedVersions((prev) => [...prev, guestVer])
          setActiveVersion(guestVer)
          showToast('Room preview generated!')
        } else {
          setGenerationNotice(
            data?.message ||
              'AI room visualization is running in development mock mode. Connect a real AI provider to generate previews.',
          )
        }
        return
      }

      const id = await ensureDraftExists()
      const res = await requestVisualizationGeneration(id)
      const data = res?.data
      if (data?.visualization) {
        const versions = Array.isArray(data.visualization.generatedVersions)
          ? data.visualization.generatedVersions
          : []
        setGeneratedVersions(versions)
        if (versions.length > 0) {
          setActiveVersion(versions[versions.length - 1])
        }
      }
      if (!data?.available) {
        setGenerationNotice(
          data?.message ||
            'AI room visualization is running in development mock mode. Connect a real AI provider to generate previews.',
        )
      }
      setHistoryRefreshToken((n) => n + 1)
    } catch (err) {
      setGenerationError(
        extractApiError(err, 'Unable to generate your room preview right now.'),
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const handleToggleFavouriteVersion = async (versionId, nextFav) => {
    if (!isAuthenticated || !visualizationId) {
      setGeneratedVersions((prev) =>
        prev.map((v) =>
          v.versionId === versionId ? { ...v, isFavourite: nextFav } : v,
        ),
      )
      showToast(nextFav ? 'Marked favourite for this session' : 'Removed from favourites')
      return
    }
    try {
      const res = await toggleVersionFavouriteRequest(
        visualizationId,
        versionId,
        nextFav,
      )
      const versions = res?.data?.visualization?.generatedVersions || []
      setGeneratedVersions(versions)
      showToast(nextFav ? 'Saved version as favourite' : 'Removed from favourites')
    } catch (err) {
      showToast(extractApiError(err, 'Unable to update favourite status.'))
    }
  }

  const handleDeleteVersion = async (versionId) => {
    if (!isAuthenticated || !visualizationId) {
      setGeneratedVersions((prev) => {
        const next = prev.filter((v) => v.versionId !== versionId)
        if (activeVersion?.versionId === versionId) {
          setActiveVersion(next[next.length - 1] || null)
        }
        return next
      })
      showToast('Version removed')
      return
    }
    try {
      const res = await deleteVersionRequest(visualizationId, versionId)
      const versions = res?.data?.visualization?.generatedVersions || []
      setGeneratedVersions(versions)
      if (activeVersion?.versionId === versionId) {
        setActiveVersion(versions[versions.length - 1] || null)
      }
      showToast('Version deleted')
    } catch (err) {
      showToast(extractApiError(err, 'Unable to delete version.'))
    }
  }

  const step1Complete = Boolean(imageState.roomImage && roomType)
  const step2Valid = step1Complete && selection.validationIssues.length === 0
  const step3Complete = step2Valid && furniture.totalCount > 0

  const preparedPayload = useMemo(
    () =>
      buildVisualizerPayload({
        roomImage: imageState.roomImage,
        roomType,
        furnitureTypes,
        interiorStyle,
        colorPreference,
        placementInstructions,
        selections: selection.selections,
        selectedProducts: furniture.toBackendSelections,
        rotationDeg: imageState.rotationDeg,
      }),
    [
      imageState.roomImage,
      imageState.rotationDeg,
      roomType,
      furnitureTypes,
      interiorStyle,
      colorPreference,
      placementInstructions,
      selection.selections,
      furniture.toBackendSelections,
    ],
  )

  const goToStep = (stepNumber) => {
    if (stepNumber === 2 && !step1Complete) return
    if (stepNumber === 3 && !step2Valid) return
    if (stepNumber === 4 && !step3Complete) return
    setSaveError('')
    setActiveStep(stepNumber)
    scrollToWorkspaceTop()
  }

  if (isLoadingDesign) {
    return <PageLoader label="Loading your saved room design..." />
  }

  if (loadError) {
    return (
      <section className="bg-cream py-20">
        <Container className="max-w-xl text-center">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
            AI Room Studio
          </p>
          <h2 className="mt-3 font-serif text-3xl text-charcoal">
            Design Unavailable
          </h2>
          <p className="mt-3 font-sans text-[14px] text-charcoal/74">
            {loadError}
          </p>
          <button
            type="button"
            onClick={resetToNewDesign}
            className="mt-8 cursor-pointer bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream hover:bg-deep-walnut"
          >
            Start a New Design
          </button>
        </Container>
      </section>
    )
  }

  return (
    <>
      <section
        ref={workspaceTopRef}
        id="visualizer-workspace"
        className="scroll-mt-20 bg-cream py-16 sm:py-20 lg:py-24"
      >
        <Container>
          {/* 4-Step Indicator Bar */}
          <div className="mb-10 border-b border-charcoal/12 pb-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
                  AI Room Studio Workspace{visualizationId ? ' · Saved Draft' : ''}
                </p>
                <h2 className="mt-1.5 font-serif text-[2.1rem] font-normal text-charcoal sm:text-[2.6rem]">
                  {designTitle}
                </h2>
              </div>

              <nav aria-label="Visualizer steps" className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                {VISUALIZER_STEPS.map((step, index) => {
                  const isActive = activeStep === step.id
                  const isComplete =
                    (step.id === 1 && step1Complete && activeStep > 1) ||
                    (step.id === 2 && step2Valid && activeStep > 2) ||
                    (step.id === 3 && step3Complete && activeStep > 3)
                  const isReachable =
                    step.id === 1 ||
                    (step.id === 2 && step1Complete) ||
                    (step.id === 3 && step2Valid) ||
                    (step.id === 4 && step3Complete)

                  return (
                    <div key={step.id} className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!isReachable || isSaving}
                        onClick={() => goToStep(step.id)}
                        aria-current={isActive ? 'step' : undefined}
                        className={`inline-flex items-center gap-2 px-2 py-1.5 transition-colors ${
                          isReachable ? 'cursor-pointer' : 'cursor-not-allowed opacity-45'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-sans text-[11px] font-medium transition-colors ${
                            isActive
                              ? 'border-deep-walnut bg-deep-walnut text-cream'
                              : isComplete
                                ? 'border-walnut bg-beige text-deep-walnut'
                                : 'border-charcoal/25 bg-cream text-charcoal/70'
                          }`}
                        >
                          {isComplete ? (
                            <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                          ) : (
                            step.id
                          )}
                        </span>
                        <span
                          className={`hidden font-sans text-[10.5px] uppercase tracking-[0.15em] sm:inline ${
                            isActive
                              ? 'font-semibold text-charcoal'
                              : 'text-charcoal/65'
                          }`}
                        >
                          {step.shortLabel}
                        </span>
                      </button>

                      {index < VISUALIZER_STEPS.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="h-px w-4 bg-charcoal/18 sm:w-6"
                        />
                      )}
                    </div>
                  )
                })}
              </nav>
            </div>
          </div>

          {saveError && (
            <div
              role="alert"
              className="mb-8 flex items-start gap-2.5 border border-deep-walnut/45 bg-beige/55 px-4 py-3 font-sans text-[13px] text-deep-walnut"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span>{saveError}</span>
            </div>
          )}

          {/* Workspace Active Step Panel */}
          <AnimatePresence mode="wait">
            {activeStep === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-12"
              >
                <div className="lg:col-span-7">
                  <div className="mb-4 flex items-end justify-between">
                    <div>
                      <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                        Step 1 of 4
                      </p>
                      <h3 className="mt-1 font-serif text-[1.9rem] font-normal text-charcoal">
                        Room Upload
                      </h3>
                    </div>
                  </div>

                  {imageState.roomImage ? (
                    <RoomImagePreview
                      roomImage={imageState.roomImage}
                      rotationDeg={imageState.rotationDeg}
                      zoom={imageState.zoom}
                      minZoom={imageState.minZoom}
                      maxZoom={imageState.maxZoom}
                      isFullscreenOpen={imageState.isFullscreenOpen}
                      onSetFullscreenOpen={imageState.setIsFullscreenOpen}
                      onRotateLeft={imageState.rotateLeft}
                      onRotateRight={imageState.rotateRight}
                      onResetRotation={imageState.resetRotation}
                      onZoomIn={imageState.zoomIn}
                      onZoomOut={imageState.zoomOut}
                      onFitToScreen={imageState.fitToScreen}
                      onReplaceFile={handleSelectRoomFile}
                      onRemove={handleRemoveRoomImage}
                      onRetryUpload={handleRetryUpload}
                      uploadStatus={imageState.uploadStatus}
                      uploadProgress={imageState.uploadProgress}
                      uploadError={imageState.uploadError}
                      aspectRatioWarning={imageState.aspectRatioWarning}
                      isAuthenticated={isAuthenticated}
                      allowPlacementEditing={false}
                      error={imageState.imageError}
                      selection={selection}
                    />
                  ) : (
                    <RoomImageUploader
                      onSelectFile={handleSelectRoomFile}
                      error={imageState.imageError}
                      isProcessing={imageState.isProcessing}
                      localProgress={imageState.localProgress}
                    />
                  )}
                </div>

                <div className="lg:col-span-5">
                  <RoomDescriptionInput
                    roomType={roomType}
                    onSelectRoomType={setRoomType}
                    furnitureTypes={furnitureTypes}
                    onToggleFurnitureType={handleToggleFurnitureType}
                    placementInstructions={placementInstructions}
                    onChangeInstructions={setPlacementInstructions}
                    interiorStyle={interiorStyle}
                    onSelectStyle={setInteriorStyle}
                    colorPreference={colorPreference}
                    onSelectColor={setColorPreference}
                    hasRoomImage={Boolean(imageState.roomImage)}
                    canContinue={step1Complete && !isSaving}
                    onContinue={saveStep1Preferences}
                  />
                </div>
              </motion.div>
            )}

            {activeStep === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                className="space-y-8"
              >
                <div className="flex flex-col gap-3 border-b border-charcoal/12 pb-6 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                      Step 2 of 4
                    </p>
                    <h3 className="mt-1.5 font-serif text-[2.1rem] font-normal leading-tight text-charcoal sm:text-[2.45rem]">
                      Mark Furniture Placement Areas
                    </h3>
                    <p className="mt-2 max-w-xl font-sans text-[14px] leading-relaxed text-charcoal/72">
                      Outline rectangle or freeform zones on your room photo,
                      then save and continue to furniture selection.
                    </p>
                  </div>
                  <span className="w-fit border border-walnut/40 bg-beige/45 px-4 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-deep-walnut">
                    {selection.selections.length} Area(s) Marked
                  </span>
                </div>

                <RoomImagePreview
                  roomImage={imageState.roomImage}
                  rotationDeg={imageState.rotationDeg}
                  zoom={imageState.zoom}
                  minZoom={imageState.minZoom}
                  maxZoom={imageState.maxZoom}
                  isFullscreenOpen={imageState.isFullscreenOpen}
                  onSetFullscreenOpen={imageState.setIsFullscreenOpen}
                  onRotateLeft={imageState.rotateLeft}
                  onRotateRight={imageState.rotateRight}
                  onResetRotation={imageState.resetRotation}
                  onZoomIn={imageState.zoomIn}
                  onZoomOut={imageState.zoomOut}
                  onFitToScreen={imageState.fitToScreen}
                  onReplaceFile={handleSelectRoomFile}
                  onRemove={handleRemoveRoomImage}
                  onRetryUpload={handleRetryUpload}
                  uploadStatus={imageState.uploadStatus}
                  uploadProgress={imageState.uploadProgress}
                  uploadError={imageState.uploadError}
                  aspectRatioWarning={imageState.aspectRatioWarning}
                  isAuthenticated={isAuthenticated}
                  error={imageState.imageError}
                  selection={selection}
                />

                <div className="flex flex-col-reverse gap-3 border-t border-charcoal/12 pt-7 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => goToStep(1)}
                    className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 border border-charcoal/25 px-6 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Back to Room Upload</span>
                  </button>

                  <button
                    type="button"
                    disabled={!step2Valid || isSaving}
                    onClick={saveStep2Placements}
                    className="group inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-8 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>
                      {isSaving ? 'Saving Areas...' : 'Save & Continue to Furniture'}
                    </span>
                    {!isSaving && (
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                        strokeWidth={1.5}
                      />
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {activeStep === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              >
                <FurnitureSelector
                  selection={furniture}
                  placementAreas={selection.selections}
                  requestedFurnitureTypes={furnitureTypes}
                  onBack={() => goToStep(2)}
                  onBackToPlacement={() => goToStep(2)}
                  onContinue={saveStep3Furniture}
                  onNotify={showToast}
                />
              </motion.div>
            )}

            {activeStep === 4 && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              >
                <VisualizationResult
                  designTitle={designTitle}
                  onRenameDesign={handleRenameDesign}
                  roomImage={imageState.roomImage}
                  rotationDeg={imageState.rotationDeg}
                  zoom={imageState.zoom}
                  minZoom={imageState.minZoom}
                  maxZoom={imageState.maxZoom}
                  onZoomIn={imageState.zoomIn}
                  onZoomOut={imageState.zoomOut}
                  onFitToScreen={imageState.fitToScreen}
                  selections={selection.selections}
                  showSelections={selection.showSelections}
                  onToggleSelections={() =>
                    selection.setShowSelections((prev) => !prev)
                  }
                  roomType={roomType}
                  furnitureTypes={furnitureTypes}
                  interiorStyle={interiorStyle}
                  colorPreference={colorPreference}
                  placementInstructions={placementInstructions}
                  selectedItems={furniture.selectedItems}
                  onRemoveFurniture={handleRemoveFurnitureStep4}
                  generatedResult={
                    activeVersion
                      ? {
                          imageUrl: activeVersion.generatedImageUrl,
                          status: activeVersion.status,
                          createdAt: activeVersion.createdAt
                            ? new Date(activeVersion.createdAt).toLocaleDateString('en-IN')
                            : '',
                        }
                      : null
                  }
                  versions={generatedVersions}
                  activeVersionId={activeVersion?.versionId || null}
                  isGenerating={isGenerating}
                  generationNotice={generationNotice}
                  generationError={generationError}
                  onGenerate={handleRequestGeneration}
                  onSelectVersion={(ver) => setActiveVersion(ver)}
                  onToggleFavouriteVersion={handleToggleFavouriteVersion}
                  onDeleteVersion={handleDeleteVersion}
                  preparedPayload={preparedPayload}
                  onEditPreferences={() => goToStep(1)}
                  onEditAreas={() => goToStep(2)}
                  onEditFurniture={() => goToStep(3)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </Container>
      </section>

      {/* Persisted MongoDB Design History (authenticated) or gentle optional sign-in invite (guest) */}
      {isAuthenticated ? (
        <MyDesignsSection
          activeVisualizationId={visualizationId}
          refreshToken={historyRefreshToken}
          onOpenDesign={(id) => {
            setSearchParams({ design: id }, { replace: false })
            scrollToWorkspaceTop()
          }}
          onCreateNew={resetToNewDesign}
          onDeletedDesign={(deletedId) => {
            if (deletedId === visualizationId) {
              resetToNewDesign()
            }
          }}
          onNotify={showToast}
        />
      ) : (
        <section className="border-t border-charcoal/12 bg-beige/22 py-12 sm:py-14">
          <Container className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                Optional Account Sync
              </p>
              <h3 className="mt-1 font-serif text-[1.7rem] font-normal text-charcoal">
                Save Designs Across Visits
              </h3>
              <p className="mt-1 max-w-xl font-sans text-[13.5px] text-charcoal/72">
                You can upload, style, generate, compare, and download room
                previews right away as a guest. Sign in anytime to save designs
                and version history to your account.
              </p>
            </div>
            <Link
              to="/login?redirect=/ai-room-visualizer"
              className="inline-flex h-11 shrink-0 items-center justify-center border border-charcoal/25 bg-cream px-6 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-cream"
            >
              Sign In to Save
            </Link>
          </Container>
        </section>
      )}
    </>
  )
}
