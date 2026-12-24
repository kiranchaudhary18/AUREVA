import { useRef, useState } from 'react'
import {
  ArrowLeft,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Save,
  Scan,
  ShoppingBag,
  Sparkles,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { ROOM_TYPES } from '../../data/roomVisualizerData'
import { useStore } from '../../hooks/useStore'
import { BeforeAfterComparison } from './BeforeAfterComparison'
import { DesignSummary } from './DesignSummary'
import { DesignVersions } from './DesignVersions'
import { GenerationPanel } from './GenerationPanel'
import { RoomAreaSelector } from './RoomAreaSelector'
import { SaveDesignModal } from './SaveDesignModal'

/**
 * Complete Step 4 Preview, Comparison & Design Workspace.
 * Prepared for real future AI-generated images — never displays fake results
 * or enables Download/Add-to-Cart on nonexistent generated renders.
 */
export function VisualizationResult({
  designTitle,
  onRenameDesign,
  roomImage,
  rotationDeg = 0,
  zoom = 1,
  minZoom = 0.75,
  maxZoom = 2.5,
  onZoomIn,
  onZoomOut,
  onFitToScreen,
  selections = [],
  showSelections = true,
  onToggleSelections,
  roomType,
  furnitureTypes = [],
  interiorStyle,
  colorPreference,
  placementInstructions,
  selectedItems = [],
  onRemoveFurniture,
  generatedResult = null,
  versions = [],
  activeVersionId = null,
  isGenerating = false,
  generationNotice = '',
  generationError = '',
  onGenerate,
  onSelectVersion,
  onToggleFavouriteVersion,
  onDeleteVersion,
  onEditPreferences,
  onEditAreas,
  onEditFurniture,
}) {
  const { addToCart } = useStore()
  const isAddingBatchRef = useRef(false)

  const [validationError, setValidationError] = useState('')
  const [modalState, setModalState] = useState({ open: false, mode: 'rename', targetVersion: null })
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  const hasRealGeneratedResult = Boolean(
    generatedResult?.imageUrl &&
      generatedResult.imageUrl !== roomImage?.previewUrl,
  )

  const roomLabel =
    ROOM_TYPES.find((r) => r.id === roomType)?.label || 'Not selected'

  const areaLookup = new Map(
    selections.map((sel, idx) => [
      sel.selectionId,
      `Area ${idx + 1}: ${sel.areaName}`,
    ]),
  )

  const handleGenerateClick = async () => {
    const missing = []
    if (!roomImage?.previewUrl) missing.push('an uploaded room photo')
    if (!roomType) missing.push('a room type')
    if (selectedItems.length === 0) missing.push('at least one selected furniture piece')

    if (missing.length > 0) {
      setValidationError(`Before generating, please provide ${missing.join(', ')}.`)
      return
    }

    setValidationError('')
    await onGenerate?.()
  }

  const handleAddAllSelectedToCart = async () => {
    if (!hasRealGeneratedResult || isAddingBatchRef.current) return
    isAddingBatchRef.current = true
    setIsAddingToCart(true)
    try {
      for (const item of selectedItems) {
        const productRef = item._productRef
        if (!productRef || productRef.inStock === false) continue
        await addToCart(
          {
            ...productRef,
            selectedColor: item.selectedColor,
            selectedMaterial: item.selectedMaterial,
          },
          item.quantity || 1,
        )
      }
    } finally {
      isAddingBatchRef.current = false
      setIsAddingToCart(false)
    }
  }

  const handleDownloadGenerated = async () => {
    if (!hasRealGeneratedResult) return
    const safeFilename = `${(designTitle || 'aureva-room-design').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'aureva-room-design'}.png`
    // Data URLs (guest previews) download directly without a network fetch
    if (generatedResult.imageUrl.startsWith('data:')) {
      const link = document.createElement('a')
      link.href = generatedResult.imageUrl
      link.download = safeFilename
      document.body.appendChild(link)
      link.click()
      link.remove()
      return
    }
    try {
      const response = await fetch(generatedResult.imageUrl, { mode: 'cors' })
      if (!response.ok) throw new Error('Download failed')
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = safeFilename
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
    } catch {
      // Fallback for cross-origin restrictions: open safely in a new tab
      window.open(generatedResult.imageUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-charcoal/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
            Step 4 of 4 &bull; {designTitle}
          </p>
          <h3 className="mt-1.5 font-serif text-[2.2rem] font-normal leading-tight text-charcoal sm:text-[2.65rem]">
            Your Space, Your Vision
          </h3>
          <p className="mt-2 max-w-2xl font-sans text-[14px] leading-relaxed text-charcoal/72">
            Review your room, selected furniture and design preferences before
            creating your personalized visualization.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalState({ open: true, mode: 'rename' })}
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 border border-charcoal/22 bg-cream px-4 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal"
        >
          <Edit3 className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Rename Design</span>
        </button>
      </div>

      {/* Main Two-Column Review Workspace */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* LEFT: Original Room Photo + Placement Overlays + Zoom */}
        <div className="flex flex-col border border-charcoal/12 bg-cream lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal/10 px-4 py-3">
            <div>
              <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut">
                Original Room &bull; {roomLabel}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {selections.length > 0 && (
                <button
                  type="button"
                  onClick={onToggleSelections}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 border border-charcoal/18 bg-white px-2.5 font-sans text-[10px] uppercase tracking-[0.14em] text-charcoal hover:border-walnut"
                >
                  {showSelections ? (
                    <>
                      <EyeOff className="h-3 w-3" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3" />
                      <span>Show Areas</span>
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                disabled={zoom <= minZoom}
                onClick={onZoomOut}
                aria-label="Zoom out"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal hover:border-walnut disabled:opacity-40"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[40px] text-center font-sans text-[11px] text-charcoal/78">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                disabled={zoom >= maxZoom}
                onClick={onZoomIn}
                aria-label="Zoom in"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal hover:border-walnut disabled:opacity-40"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onFitToScreen}
                aria-label="Fit to screen"
                className="inline-flex h-8 cursor-pointer items-center gap-1 border border-charcoal/18 bg-white px-2 font-sans text-[10px] uppercase tracking-[0.14em] text-charcoal hover:border-walnut"
              >
                <Scan className="h-3 w-3" />
                <span className="hidden sm:inline">Fit</span>
              </button>
            </div>
          </div>

          {roomImage?.previewUrl ? (
            <RoomAreaSelector
              imageUrl={roomImage.previewUrl}
              imageAlt={`Original room photo: ${roomImage.name}`}
              naturalWidth={roomImage.width}
              naturalHeight={roomImage.height}
              rotationDeg={rotationDeg}
              zoom={zoom}
              selections={selections}
              showSelections={showSelections}
              readOnly
            />
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center bg-beige/35 p-6 font-sans text-[13px] text-charcoal/60">
              No room image uploaded yet.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-charcoal/10 px-4 py-3 font-sans text-[11.5px] text-charcoal/65">
            <span>
              {selections.length}{' '}
              {selections.length === 1 ? 'placement area' : 'placement areas'}{' '}
              marked
            </span>
            <button
              type="button"
              onClick={onEditAreas}
              className="cursor-pointer text-[10.5px] uppercase tracking-[0.16em] text-deep-walnut underline-offset-4 hover:underline"
            >
              Edit Photo &amp; Areas
            </button>
          </div>
        </div>

        {/* RIGHT: Selected Furniture List */}
        <div className="flex flex-col border border-charcoal/12 bg-cream lg:col-span-5">
          <div className="flex items-center justify-between border-b border-charcoal/10 px-5 py-4">
            <div>
              <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut">
                Selected Furniture
              </p>
              <h4 className="mt-0.5 font-serif text-[1.45rem] font-normal text-charcoal">
                {selectedItems.length}{' '}
                {selectedItems.length === 1 ? 'Piece' : 'Pieces'}
              </h4>
            </div>
            <button
              type="button"
              onClick={onEditFurniture}
              className="cursor-pointer font-sans text-[10.5px] uppercase tracking-[0.16em] text-deep-walnut underline-offset-4 hover:underline"
            >
              Change Selection
            </button>
          </div>

          {selectedItems.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <p className="font-serif text-xl text-charcoal">
                No furniture selected yet.
              </p>
              <button
                type="button"
                onClick={onEditFurniture}
                className="mt-4 cursor-pointer border border-charcoal/25 px-5 py-2 font-sans text-[10.5px] uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
              >
                Choose Furniture
              </button>
            </div>
          ) : (
            <ul className="max-h-[420px] divide-y divide-charcoal/10 overflow-y-auto px-5">
              {selectedItems.map((item) => {
                const variantText = [item.selectedColor, item.selectedMaterial]
                  .filter(Boolean)
                  .join(' · ')
                const areaLabel = item.placementAreaId
                  ? areaLookup.get(item.placementAreaId) || 'General room'
                  : 'General room / Unassigned'

                return (
                  <li key={item.selectionKey} className="flex gap-3.5 py-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden bg-white">
                      <img
                        src={item.referenceImageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate font-serif text-[1.15rem] text-charcoal">
                          {item.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemoveFurniture?.(item.selectionKey)}
                          aria-label={`Remove ${item.name}`}
                          className="shrink-0 cursor-pointer text-charcoal/50 transition-colors hover:text-deep-walnut"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                      <p className="mt-0.5 font-sans text-[11.5px] text-charcoal/62">
                        Qty {item.quantity}
                        {variantText ? ` · ${variantText}` : ''}
                      </p>
                      <p className="mt-1 font-sans text-[11.5px] text-deep-walnut">
                        {areaLabel}
                      </p>
                      {item.isUnavailable && (
                        <p className="mt-1 font-sans text-[11px] text-deep-walnut">
                          Currently unavailable —{' '}
                          <button
                            type="button"
                            onClick={onEditFurniture}
                            className="cursor-pointer underline underline-offset-2"
                          >
                            replace piece
                          </button>
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Design Summary */}
      <DesignSummary
        roomType={roomType}
        furnitureTypes={furnitureTypes}
        interiorStyle={interiorStyle}
        colorPreference={colorPreference}
        placementInstructions={placementInstructions}
        placementAreaCount={selections.length}
        selectedFurnitureCount={selectedItems.length}
        onEditPreferences={onEditPreferences}
      />

      {/* AI Generation Preparation Panel */}
      <GenerationPanel
        roomImage={roomImage}
        selectedFurnitureCount={selectedItems.length}
        placementAreaCount={selections.length}
        interiorStyle={interiorStyle}
        isGenerating={isGenerating}
        validationError={validationError || generationError}
        devNoticeMessage={generationNotice}
        devNoticeVisible={Boolean(generationNotice)}
        onGenerate={handleGenerateClick}
      />

      {/* Generated Result Container (disabled actions until a real result exists) */}
      <section className="border border-charcoal/12 bg-cream">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-charcoal/10 px-6 py-4">
          <div>
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
              Generated Result
            </p>
            <p className="mt-0.5 font-sans text-[12px] text-charcoal/62">
              {hasRealGeneratedResult
                ? `Status: ${generatedResult.status || 'Completed'} · ${generatedResult.createdAt || ''}`
                : 'Status: Awaiting AI service connection'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!hasRealGeneratedResult}
              onClick={() => setModalState({ open: true, mode: 'save' })}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-charcoal/20 bg-white px-3.5 py-2 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Save Design</span>
            </button>
            <button
              type="button"
              disabled={!hasRealGeneratedResult}
              onClick={handleDownloadGenerated}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-charcoal/20 bg-white px-3.5 py-2 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Download</span>
            </button>
            <button
              type="button"
              disabled={!hasRealGeneratedResult || isAddingToCart}
              onClick={handleAddAllSelectedToCart}
              className="inline-flex cursor-pointer items-center gap-1.5 bg-charcoal px-4 py-2 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-cream disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Add Selected to Cart</span>
            </button>
          </div>
        </div>

        <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-14 text-center sm:min-h-[340px]">
          {hasRealGeneratedResult ? (
            <div className="w-full space-y-3">
              <img
                src={generatedResult.imageUrl}
                alt="AI generated room visualization"
                className="mx-auto max-h-[540px] w-full object-contain"
              />
              <p className="font-sans text-[11.5px] text-charcoal/60">
                AI-generated room previews are visual suggestions. Actual product
                appearance, dimensions, colors and placement may vary.
              </p>
            </div>
          ) : (
            <>
              <div className="flex h-14 w-14 items-center justify-center border border-walnut/40 bg-beige/35 text-deep-walnut">
                <Sparkles className="h-6 w-6" strokeWidth={1.3} />
              </div>
              <h4 className="mt-5 font-serif text-[1.7rem] font-normal text-charcoal">
                No Generated Preview Yet
              </h4>
              <p className="mt-2 max-w-md font-sans text-[13.5px] leading-relaxed text-charcoal/68">
                Your generated room preview, download option, and batch Add to
                Cart action will activate once a real AI preview has been
                created.
              </p>
            </>
          )}
        </div>
      </section>

      {/* Before & After Comparison */}
      <BeforeAfterComparison
        originalImageUrl={roomImage?.previewUrl}
        generatedImageUrl={hasRealGeneratedResult ? generatedResult.imageUrl : null}
      />

      {/* Multiple Design Versions (real versions only) */}
      <DesignVersions
        versions={versions.map((ver, idx) => ({
          id: ver.versionId,
          versionNumber: idx + 1,
          imageUrl: ver.generatedImageUrl,
          style: ver.promptMetadata?.interiorStyle || interiorStyle,
          furnitureCount: ver.selectedProducts?.length || 0,
          createdAt: ver.createdAt
            ? new Date(ver.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })
            : '',
          isFavourite: Boolean(ver.isFavourite),
          raw: ver,
        }))}
        activeVersionId={activeVersionId}
        onViewVersion={(v) => onSelectVersion?.(v.raw)}
        onCompareVersion={(v) => onSelectVersion?.(v.raw)}
        onToggleFavourite={(versionId) => {
          const target = versions.find((v) => v.versionId === versionId)
          if (target) onToggleFavouriteVersion?.(versionId, !target.isFavourite)
        }}
        onDeleteVersion={(v) =>
          setModalState({ open: true, mode: 'delete', targetVersion: v.raw })
        }
      />

      {/* Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-charcoal/12 pt-6">
        <button
          type="button"
          onClick={onEditFurniture}
          className="inline-flex h-12 cursor-pointer items-center gap-2 border border-charcoal/25 px-6 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Back to Furniture</span>
        </button>

        <button
          type="button"
          disabled={isGenerating}
          onClick={handleGenerateClick}
          className="inline-flex h-12 cursor-pointer items-center gap-2 bg-charcoal px-8 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:opacity-55"
        >
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{isGenerating ? 'Generating Preview...' : 'Generate Room Preview'}</span>
        </button>
      </div>

      {/* Rename / Delete Version Modal */}
      <SaveDesignModal
        isOpen={modalState.open}
        mode={modalState.mode}
        initialTitle={designTitle}
        targetLabel={
          modalState.targetVersion
            ? `Version (${modalState.targetVersion.versionId})`
            : 'this design'
        }
        onClose={() =>
          setModalState({ open: false, mode: 'rename', targetVersion: null })
        }
        onConfirm={(nextTitle) => {
          if (modalState.mode === 'delete' && modalState.targetVersion) {
            onDeleteVersion?.(modalState.targetVersion.versionId)
            return
          }
          if (modalState.mode === 'rename' || modalState.mode === 'save') {
            onRenameDesign?.(nextTitle)
          }
        }}
      />
    </div>
  )
}
