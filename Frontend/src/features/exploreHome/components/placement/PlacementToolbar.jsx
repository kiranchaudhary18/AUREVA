import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Redo2,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Trash2,
  Undo2,
  X,
} from 'lucide-react'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import { getReplacementAlternatives } from '../../constants/placementConfig'
import { ROOM_CAMERA_CONFIG } from '../../constants/roomCameraConfig'

const NUDGE_STEP = 0.25

/**
 * Contextual 3D furniture placement toolbar (Step 13).
 * Supports Move (nudge + live drag), Rotate Left/Right, Reset, Replace preview,
 * Remove, Undo/Redo, Confirm & Save, and keyboard shortcuts (Arrows, Q/E, Ctrl+Z/Y).
 */
export function PlacementToolbar({
  asset,
  arrangement,
  selectedVariantLabel = '',
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion()
  const [showReplaceList, setShowReplaceList] = useState(false)
  const [confirmingRemove, setConfirmingRemove] = useState(false)

  const fid = asset?.furnitureId || asset?.id
  const roomLabel = asset?.roomId
    ? ROOM_CAMERA_CONFIG[asset.roomId]?.label || asset.roomId
    : ''
  const isInvalid = arrangement?.validationError?.furnitureId === fid
  const alternatives = getReplacementAlternatives(asset)

  // Keyboard shortcuts for desktop accessibility while Arrange Mode is active
  useEffect(() => {
    if (!asset || !arrangement?.isArrangeMode) return undefined
    const onKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) arrangement.redo()
        else arrangement.undo()
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        arrangement.redo()
        return
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        arrangement.nudgeItem(fid, -NUDGE_STEP, 0)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        arrangement.nudgeItem(fid, NUDGE_STEP, 0)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        arrangement.nudgeItem(fid, 0, -NUDGE_STEP)
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        arrangement.nudgeItem(fid, 0, NUDGE_STEP)
      } else if (e.key.toLowerCase() === 'q') {
        arrangement.rotateItem(fid, -1)
      } else if (e.key.toLowerCase() === 'e') {
        arrangement.rotateItem(fid, 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [asset, arrangement, fid])

  if (!asset || !arrangement?.isArrangeMode) return null

  const pending = arrangement.pendingReplacement

  return (
    <motion.section
      role="region"
      aria-label={`Arrange ${asset.displayName}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
      className="pointer-events-auto mx-auto w-full max-w-3xl border border-charcoal/16 bg-cream/96 px-4 py-3.5 shadow-[0_20px_54px_rgba(41,37,31,0.2)] backdrop-blur-md sm:px-5"
    >
      {/* Top Info Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal/10 pb-2.5">
        <div className="min-w-0">
          <p className="font-sans text-[9.5px] font-semibold uppercase tracking-[0.2em] text-walnut">
            {roomLabel} &bull; Live Placement
            {selectedVariantLabel ? ` • ${selectedVariantLabel}` : ''}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-serif text-[1.25rem] font-normal text-charcoal">
              {asset.displayName}
            </h3>
            <span
              className={`inline-flex items-center gap-1 border px-2 py-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.14em] ${
                isInvalid
                  ? 'border-[#A63D2F]/50 bg-[#FBEAE7] text-[#8A2F23]'
                  : 'border-walnut/40 bg-beige/55 text-deep-walnut'
              }`}
            >
              {isInvalid ? (
                <>
                  <AlertTriangle className="h-3 w-3" strokeWidth={1.6} />
                  <span>{arrangement.validationError.reason}</span>
                </>
              ) : (
                <>
                  <Check className="h-3 w-3" strokeWidth={2} />
                  <span>Valid Position</span>
                </>
              )}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Exit arrange mode"
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal hover:border-charcoal"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </div>

      {/* Invalid Placement Revert Banner */}
      {isInvalid && (
        <div className="mt-2.5 flex items-center justify-between gap-3 border border-[#A63D2F]/35 bg-[#FBEAE7] px-3 py-2 font-sans text-[11.5px] text-[#8A2F23]">
          <span>Placement warning: {arrangement.validationError.reason}</span>
          <button
            type="button"
            onClick={() => arrangement.revertToLastValid(fid)}
            className="shrink-0 cursor-pointer border border-[#8A2F23]/40 bg-white px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#8A2F23] hover:bg-cream"
          >
            Revert Last Valid
          </button>
        </div>
      )}

      {/* Replacement Preview Bar */}
      {pending?.furnitureId === fid ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-walnut/45 bg-beige/40 px-3.5 py-2.5 font-sans text-[12px] text-charcoal">
          <span>
            Previewing replacement:{' '}
            <strong>{pending.replacementAsset.displayName}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={arrangement.cancelReplacement}
              className="h-8 cursor-pointer border border-charcoal/20 bg-white px-3 text-[9.5px] font-medium uppercase tracking-[0.14em]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                arrangement.confirmReplacement()
                setShowReplaceList(false)
              }}
              className="h-8 cursor-pointer bg-deep-walnut px-3.5 text-[9.5px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-charcoal"
            >
              Confirm Replace
            </button>
          </div>
        </div>
      ) : (
        /* Primary Contextual Controls */
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          {/* Move D-Pad (touch-friendly) */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Move left"
              onClick={() => arrangement.nudgeItem(fid, -NUDGE_STEP, 0)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal hover:border-deep-walnut"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Move forward"
              onClick={() => arrangement.nudgeItem(fid, 0, -NUDGE_STEP)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal hover:border-deep-walnut"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Move backward"
              onClick={() => arrangement.nudgeItem(fid, 0, NUDGE_STEP)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal hover:border-deep-walnut"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Move right"
              onClick={() => arrangement.nudgeItem(fid, NUDGE_STEP, 0)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal hover:border-deep-walnut"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Rotate, Undo/Redo, Reset, Replace, Remove */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-label="Rotate left 15 degrees"
              onClick={() => arrangement.rotateItem(fid, -1)}
              className="inline-flex h-9 cursor-pointer items-center gap-1 border border-charcoal/18 bg-white px-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:border-deep-walnut"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Left</span>
            </button>
            <button
              type="button"
              aria-label="Rotate right 15 degrees"
              onClick={() => arrangement.rotateItem(fid, 1)}
              className="inline-flex h-9 cursor-pointer items-center gap-1 border border-charcoal/18 bg-white px-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:border-deep-walnut"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Right</span>
            </button>

            <button
              type="button"
              disabled={!arrangement.canUndo}
              aria-label="Undo last change"
              onClick={arrangement.undo}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={!arrangement.canRedo}
              aria-label="Redo change"
              onClick={arrangement.redo}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>

            {alternatives.length > 0 && (
              <button
                type="button"
                onClick={() => setShowReplaceList((s) => !s)}
                className="inline-flex h-9 cursor-pointer items-center gap-1 border border-charcoal/18 bg-white px-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:border-deep-walnut"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Replace</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => arrangement.resetItem(fid)}
              className="inline-flex h-9 cursor-pointer items-center border border-charcoal/18 bg-white px-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal hover:border-deep-walnut"
            >
              Reset
            </button>

            {confirmingRemove ? (
              <div className="inline-flex items-center gap-1 border border-[#8A2F23]/45 bg-[#FBEAE7] px-2 py-1">
                <span className="font-sans text-[9.5px] font-medium text-[#8A2F23]">
                  Remove?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingRemove(false)
                    arrangement.removeItem(fid)
                    onClose?.()
                  }}
                  className="cursor-pointer bg-[#8A2F23] px-2 py-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.12em] text-cream hover:bg-charcoal"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingRemove(false)}
                  className="cursor-pointer border border-charcoal/20 bg-white px-2 py-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.12em] text-charcoal"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingRemove(true)}
                aria-label="Remove furniture from room"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-deep-walnut hover:border-[#8A2F23] hover:text-[#8A2F23]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              disabled={isInvalid}
              onClick={() => arrangement.confirmPlacement(fid)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 bg-charcoal px-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-cream hover:bg-deep-walnut disabled:opacity-45"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Confirm</span>
            </button>
          </div>
        </div>
      )}

      {/* Optional Replace Alternatives Picker */}
      {showReplaceList && alternatives.length > 0 && !pending && (
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-charcoal/10 pt-2.5">
          {alternatives.map((alt) => (
            <button
              key={alt.furnitureId}
              type="button"
              onClick={() => arrangement.previewReplacement(fid, alt)}
              className="cursor-pointer border border-charcoal/18 bg-white px-3 py-1.5 font-sans text-[11px] text-charcoal hover:border-deep-walnut hover:bg-beige/45"
            >
              {alt.displayName}
            </button>
          ))}
        </div>
      )}

      <p className="mt-2 font-sans text-[10px] text-charcoal/52">
        Tip: Use arrows or buttons to move, Q/E to rotate, Ctrl+Z to undo.
        Current 3D representations use procedural models until licensed GLBs are provided.
      </p>
    </motion.section>
  )
}
