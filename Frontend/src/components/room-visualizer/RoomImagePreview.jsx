import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  Pentagon,
  RotateCcw,
  Square,
  Trash2,
  Undo2,
  X,
} from 'lucide-react'
import { useLockBodyScroll } from '../../hooks/useScrollState'
import {
  ACCEPTED_ROOM_IMAGE_EXTENSIONS,
  formatFileSize,
} from '../../utils/roomImageUtils'
import { ImageAdjustmentToolbar } from './ImageAdjustmentToolbar'
import { PlacementAreaCard } from './PlacementAreaCard'
import { RoomAreaSelector } from './RoomAreaSelector'

export function RoomImagePreview({
  roomImage,
  rotationDeg,
  zoom,
  minZoom,
  maxZoom,
  isFullscreenOpen,
  onSetFullscreenOpen,
  onRotateLeft,
  onRotateRight,
  onResetRotation,
  onZoomIn,
  onZoomOut,
  onFitToScreen,
  onReplaceFile,
  onRemove,
  onRetryUpload,
  uploadStatus = 'idle',
  uploadProgress = 0,
  uploadError = '',
  aspectRatioWarning = '',
  isAuthenticated = false,
  allowPlacementEditing = true,
  error = '',
  selection,
}) {
  const replaceInputRef = useRef(null)
  useLockBodyScroll(isFullscreenOpen)

  useEffect(() => {
    if (!isFullscreenOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onSetFullscreenOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isFullscreenOpen, onSetFullscreenOpen])

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (file) onReplaceFile(file)
    event.target.value = ''
  }

  return (
    <div className="space-y-4">
      <input
        ref={replaceInputRef}
        type="file"
        accept={ACCEPTED_ROOM_IMAGE_EXTENSIONS}
        onChange={handleFileChange}
        className="sr-only"
        aria-hidden="true"
      />

      {/* Selection Mode Toolbar (Step 2 Placement only) */}
      {allowPlacementEditing && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2.5 border border-charcoal/14 bg-cream px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={selection.drawMode === 'rectangle'}
            onClick={() => selection.setDrawMode('rectangle')}
            className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.15em] transition-colors ${
              selection.drawMode === 'rectangle'
                ? 'border-deep-walnut bg-deep-walnut text-cream'
                : 'border-charcoal/18 bg-white text-charcoal hover:border-walnut'
            }`}
          >
            <Square className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Rectangle</span>
          </button>

          <button
            type="button"
            aria-pressed={selection.drawMode === 'polygon'}
            onClick={() => selection.setDrawMode('polygon')}
            className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.15em] transition-colors ${
              selection.drawMode === 'polygon'
                ? 'border-deep-walnut bg-deep-walnut text-cream'
                : 'border-charcoal/18 bg-white text-charcoal hover:border-walnut'
            }`}
          >
            <Pentagon className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Freeform</span>
          </button>

          {selection.selections.length > 0 && (
            <button
              type="button"
              onClick={() => selection.setShowSelections((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-charcoal/18 bg-white px-3 py-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.15em] text-charcoal transition-colors hover:border-walnut"
            >
              {selection.showSelections ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Hide</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Show ({selection.selections.length})</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Polygon Draft Actions */}
        {selection.drawMode === 'polygon' ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={selection.polygonDraftPoints.length === 0}
              onClick={selection.undoPolygonPoint}
              className="inline-flex cursor-pointer items-center gap-1 border border-charcoal/18 bg-white px-2.5 py-1.5 font-sans text-[10px] uppercase tracking-[0.14em] text-charcoal disabled:opacity-40"
            >
              <Undo2 className="h-3 w-3" strokeWidth={1.5} />
              <span>Undo</span>
            </button>
            <button
              type="button"
              disabled={selection.polygonDraftPoints.length < 3}
              onClick={selection.closePolygonDraft}
              className="inline-flex cursor-pointer items-center gap-1 border border-deep-walnut bg-deep-walnut px-2.5 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-cream disabled:opacity-40"
            >
              <Check className="h-3 w-3" strokeWidth={2} />
              <span>Close Shape</span>
            </button>
            <button
              type="button"
              onClick={selection.cancelPolygonDraft}
              className="cursor-pointer border border-charcoal/18 bg-white px-2.5 py-1.5 font-sans text-[10px] uppercase tracking-[0.14em] text-deep-walnut"
            >
              Cancel
            </button>
          </div>
        ) : (
          selection.selections.length > 0 && (
            <button
              type="button"
              onClick={selection.clearAllSelections}
              className="cursor-pointer font-sans text-[10.5px] uppercase tracking-[0.16em] text-deep-walnut underline-offset-4 hover:underline"
            >
              Clear Areas
            </button>
          )
        )}
      </div>

          {/* Instructions Helper */}
          <p className="font-sans text-[12.5px] text-charcoal/70">
            {selection.drawMode === 'rectangle'
              ? 'Click and drag over your room photo to draw a rectangle placement area.'
              : selection.drawMode === 'polygon'
                ? 'Click points around the area to outline a freeform zone, then click the first point or "Close Shape".'
                : 'Select the area where you want your new furniture to appear — choose Rectangle or Freeform above, or continue with general instructions.'}
          </p>
        </>
      )}

      {/* Main Contained Image Viewer + Adjustment Toolbar */}
      <div>
        <ImageAdjustmentToolbar
          rotationDeg={rotationDeg}
          zoom={zoom}
          minZoom={minZoom}
          maxZoom={maxZoom}
          onRotateLeft={onRotateLeft}
          onRotateRight={onRotateRight}
          onResetRotation={onResetRotation}
          onZoomIn={onZoomIn}
          onZoomOut={onZoomOut}
          onFitToScreen={onFitToScreen}
          onOpenFullscreen={() => onSetFullscreenOpen(true)}
        />

        <div className="border border-charcoal/14">
          <RoomAreaSelector
            imageUrl={roomImage.previewUrl}
            imageAlt={`Uploaded room photo: ${roomImage.name}`}
            naturalWidth={roomImage.width}
            naturalHeight={roomImage.height}
            rotationDeg={rotationDeg}
            zoom={zoom}
            selections={allowPlacementEditing ? selection.selections : []}
            activeSelectionId={selection.activeSelectionId}
            drawMode={allowPlacementEditing ? selection.drawMode : 'none'}
            showSelections={allowPlacementEditing && selection.showSelections}
            readOnly={!allowPlacementEditing}
            polygonDraftPoints={selection.polygonDraftPoints}
            onSelectArea={selection.setActiveSelectionId}
            onAddRectangle={(coords) => {
              selection.addSelection({
                selectionType: 'rectangle',
                coordinates: coords,
              })
              selection.setDrawMode('none')
            }}
            onUpdateRectangle={(id, coords) =>
              selection.updateSelection(id, { coordinates: coords })
            }
            onAddPolygonPoint={selection.addPolygonPoint}
            onClosePolygon={selection.closePolygonDraft}
          />
        </div>
      </div>

      {/* Metadata & File Actions */}
      <div className="flex flex-col gap-3 border border-charcoal/12 bg-cream px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-sans text-[13px] font-medium text-charcoal">
              {roomImage.name}
            </p>
            {uploadStatus === 'uploading' && (
              <span className="border border-walnut/40 bg-beige/45 px-2 py-0.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-deep-walnut">
                Uploading {uploadProgress}%
              </span>
            )}
            {uploadStatus === 'success' && roomImage.isRemote && (
              <span className="border border-deep-walnut/30 bg-beige/45 px-2 py-0.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-deep-walnut">
                Saved
              </span>
            )}
            {!isAuthenticated && !roomImage.isRemote && (
              <span className="border border-charcoal/18 bg-beige/30 px-2 py-0.5 font-sans text-[9.5px] uppercase tracking-[0.14em] text-charcoal/65">
                Local Preview
              </span>
            )}
          </div>
          <p className="mt-0.5 font-sans text-[11.5px] text-charcoal/62">
            {roomImage.width && roomImage.height
              ? `${roomImage.width} × ${roomImage.height} px`
              : 'Reading dimensions...'}
            {roomImage.size ? ` · ${formatFileSize(roomImage.size)}` : ''}
            {rotationDeg !== 0 && ` · Rotated ${rotationDeg}° (preview only)`}
          </p>
          {uploadStatus === 'uploading' && (
            <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden bg-beige">
              <div
                style={{ width: `${uploadProgress}%` }}
                className="h-full bg-deep-walnut transition-all duration-150"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {uploadStatus === 'error' && onRetryUpload && (
            <button
              type="button"
              onClick={onRetryUpload}
              className="inline-flex cursor-pointer items-center gap-1.5 bg-deep-walnut px-3.5 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-cream transition-colors hover:bg-charcoal"
            >
              <span>Retry Upload</span>
            </button>
          )}
          <button
            type="button"
            disabled={uploadStatus === 'uploading'}
            onClick={() => replaceInputRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-charcoal/22 bg-white px-3.5 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-charcoal disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Replace Image</span>
          </button>

          <button
            type="button"
            disabled={uploadStatus === 'uploading'}
            onClick={onRemove}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-charcoal/22 bg-white px-3.5 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-deep-walnut transition-colors hover:border-deep-walnut hover:bg-beige/40 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Remove</span>
          </button>
        </div>
      </div>

      {/* Aspect ratio warning after image replacement */}
      {aspectRatioWarning && (
        <div
          role="status"
          className="flex items-start gap-2.5 border border-walnut/50 bg-beige/45 px-4 py-3 font-sans text-[12.5px] text-deep-walnut"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>{aspectRatioWarning}</span>
        </div>
      )}

      {/* Inline Selection / File / Upload Errors */}
      {(error || uploadError || selection.selectionError) && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-deep-walnut/45 bg-beige/50 px-4 py-3 font-sans text-[13px] text-deep-walnut"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>{error || uploadError || selection.selectionError}</span>
        </div>
      )}

      {/* Placement Areas List (Step 2 Placement only) */}
      {allowPlacementEditing && selection.selections.length > 0 && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-walnut">
              Marked Placement Areas ({selection.selections.length})
            </p>
            <p className="font-sans text-[11px] text-charcoal/58">
              Click a rectangle to move or resize
            </p>
          </div>
          <div className="space-y-3">
            {selection.selections.map((sel, index) => (
              <PlacementAreaCard
                key={sel.selectionId}
                selection={sel}
                index={index}
                isActive={sel.selectionId === selection.activeSelectionId}
                onSelect={selection.setActiveSelectionId}
                onUpdate={selection.updateSelection}
                onDelete={selection.deleteSelection}
              />
            ))}
          </div>
        </div>
      )}

      {/* Fullscreen Preview Lightbox */}
      <AnimatePresence>
        {isFullscreenOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Full-screen room image preview"
            className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/88 p-4 sm:p-8"
          >
            <motion.button
              type="button"
              aria-label="Close full-screen preview"
              onClick={() => onSetFullscreenOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed right-5 top-5 z-50 inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-cream/35 bg-charcoal/70 text-cream transition-colors hover:bg-deep-walnut"
            >
              <X className="h-5 w-5" strokeWidth={1.6} />
            </motion.button>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-5xl border border-cream/20 bg-charcoal"
            >
              <RoomAreaSelector
                imageUrl={roomImage.previewUrl}
                imageAlt={`Full-screen preview: ${roomImage.name}`}
                naturalWidth={roomImage.width}
                naturalHeight={roomImage.height}
                rotationDeg={rotationDeg}
                zoom={1}
                selections={selection.selections}
                activeSelectionId={selection.activeSelectionId}
                showSelections={selection.showSelections}
                readOnly
                className="aspect-[16/10] bg-charcoal"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
