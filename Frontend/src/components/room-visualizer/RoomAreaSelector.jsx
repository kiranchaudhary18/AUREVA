import { useCallback, useEffect, useRef, useState } from 'react'
import {
  clientToImagePercent,
  computeFittedStage,
  normalizeRect,
} from '../../utils/coordinateMapping'
import { PolygonSelection } from './PolygonSelection'
import { RectangleSelection } from './RectangleSelection'
import { SelectionOverlay } from './SelectionOverlay'

/**
 * Responsive room image stage with accurate coordinate mapping across
 * `object-fit` scaling, viewport resizing, CSS zoom, and 90° rotation.
 *
 * Supports two drawing modes:
 * - 'rectangle': click & drag to draw; drag/resize existing active rectangle.
 * - 'polygon':   click vertices to outline a freeform placement zone.
 */
export function RoomAreaSelector({
  imageUrl,
  imageAlt,
  naturalWidth,
  naturalHeight,
  rotationDeg = 0,
  zoom = 1,
  selections = [],
  activeSelectionId = null,
  drawMode = 'none',
  showSelections = true,
  polygonDraftPoints = [],
  onSelectArea,
  onAddRectangle,
  onUpdateRectangle,
  onAddPolygonPoint,
  onClosePolygon,
  readOnly = false,
  className = '',
}) {
  const containerRef = useRef(null)
  const stageRef = useRef(null)

  const [stageSize, setStageSize] = useState(null)
  const [dragStart, setDragStart] = useState(null)
  const [draftRect, setDraftRect] = useState(null)

  const recomputeStage = useCallback(() => {
    const el = containerRef.current
    if (!el || !naturalWidth || !naturalHeight) return
    const next = computeFittedStage({
      naturalWidth,
      naturalHeight,
      containerWidth: el.clientWidth,
      containerHeight: el.clientHeight,
      rotationDeg,
    })
    if (next) setStageSize(next)
  }, [naturalWidth, naturalHeight, rotationDeg])

  useEffect(() => {
    recomputeStage()
    const el = containerRef.current
    if (!el || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', recomputeStage)
      return () => window.removeEventListener('resize', recomputeStage)
    }
    const observer = new ResizeObserver(recomputeStage)
    observer.observe(el)
    return () => observer.disconnect()
  }, [recomputeStage])

  const toImagePercent = useCallback(
    (clientX, clientY) => {
      const stageEl = stageRef.current
      if (!stageEl || !stageSize) return null
      const rect = stageEl.getBoundingClientRect()
      const stageCenterX = rect.left + rect.width / 2
      const stageCenterY = rect.top + rect.height / 2
      return clientToImagePercent({
        clientX,
        clientY,
        stageCenterX,
        stageCenterY,
        stageWidth: stageSize.width,
        stageHeight: stageSize.height,
        zoom,
        rotationDeg,
      })
    },
    [stageSize, zoom, rotationDeg],
  )

  const handleStagePointerDown = (event) => {
    if (readOnly) return
    if (drawMode === 'none') {
      onSelectArea?.(null)
      return
    }

    const point = toImagePercent(event.clientX, event.clientY)
    if (!point) return

    if (drawMode === 'polygon') {
      event.preventDefault()
      event.stopPropagation()
      onAddPolygonPoint?.(point)
      return
    }

    if (drawMode === 'rectangle') {
      event.preventDefault()
      event.stopPropagation()
      event.currentTarget.setPointerCapture?.(event.pointerId)
      setDragStart(point)
      setDraftRect({ x: point.x, y: point.y, width: 0, height: 0 })
    }
  }

  const handleStagePointerMove = (event) => {
    if (readOnly || drawMode !== 'rectangle' || !dragStart) return
    const point = toImagePercent(event.clientX, event.clientY)
    if (!point) return
    setDraftRect(normalizeRect(dragStart, point))
  }

  const handleStagePointerUp = () => {
    if (readOnly || drawMode !== 'rectangle' || !dragStart) return
    if (draftRect && draftRect.width >= 4 && draftRect.height >= 4) {
      onAddRectangle?.(draftRect)
    }
    setDragStart(null)
    setDraftRect(null)
  }

  const activeRectangle =
    !readOnly && showSelections && drawMode === 'none'
      ? selections.find(
          (sel) =>
            sel.selectionId === activeSelectionId &&
            sel.selectionType === 'rectangle',
        ) || null
      : null

  return (
    <div
      ref={containerRef}
      className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-beige/40 ${className}`}
    >
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
        style={{
          width: stageSize ? `${stageSize.width}px` : '100%',
          height: stageSize ? `${stageSize.height}px` : '100%',
          transform: `scale(${zoom}) rotate(${rotationDeg}deg)`,
          transformOrigin: 'center center',
        }}
        className={`relative shrink-0 select-none ${
          !readOnly && (drawMode === 'rectangle' || drawMode === 'polygon')
            ? 'cursor-crosshair touch-none'
            : ''
        }`}
      >
        <img
          src={imageUrl}
          alt={imageAlt}
          draggable={false}
          onLoad={recomputeStage}
          className="h-full w-full object-fill"
        />

        {/* Saved rectangle & polygon overlays */}
        <SelectionOverlay
          selections={selections}
          activeSelectionId={activeSelectionId}
          showSelections={showSelections}
          rotationDeg={rotationDeg}
          onSelectArea={onSelectArea}
          readOnly={readOnly}
        />

        {/* Active rectangle move/resize handles */}
        {activeRectangle && (
          <RectangleSelection
            selection={activeRectangle}
            toImagePercent={toImagePercent}
            onUpdateCoordinates={(coords) =>
              onUpdateRectangle?.(activeRectangle.selectionId, coords)
            }
          />
        )}

        {/* Active rectangle drag draft */}
        {draftRect && draftRect.width > 0 && draftRect.height > 0 && (
          <div
            style={{
              left: `${draftRect.x}%`,
              top: `${draftRect.y}%`,
              width: `${draftRect.width}%`,
              height: `${draftRect.height}%`,
            }}
            className="pointer-events-none absolute z-30 border-2 border-dashed border-cream bg-walnut/30"
          />
        )}

        {/* Active polygon draft */}
        {!readOnly && drawMode === 'polygon' && (
          <PolygonSelection
            points={polygonDraftPoints}
            onClosePolygon={onClosePolygon}
          />
        )}
      </div>
    </div>
  )
}
