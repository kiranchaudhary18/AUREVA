import { useRef } from 'react'
import { moveRect, resizeRect } from '../../utils/coordinateMapping'

const HANDLES = [
  { key: 'nw', className: '-left-1.5 -top-1.5 cursor-nwse-resize' },
  { key: 'ne', className: '-right-1.5 -top-1.5 cursor-nesw-resize' },
  { key: 'sw', className: '-left-1.5 -bottom-1.5 cursor-nesw-resize' },
  { key: 'se', className: '-right-1.5 -bottom-1.5 cursor-nwse-resize' },
]

/**
 * Provides interactive drag-to-move and 4-corner resize handles for the
 * currently selected rectangle placement area. Coordinates remain normalized
 * percentages `[0, 100]` of the natural uploaded image.
 */
export function RectangleSelection({
  selection,
  toImagePercent,
  onUpdateCoordinates,
}) {
  const dragStateRef = useRef(null)

  if (!selection || selection.selectionType !== 'rectangle') return null
  const rect = selection.coordinates

  const startInteraction = (kind, handle = null) => (event) => {
    event.preventDefault()
    event.stopPropagation()
    const point = toImagePercent(event.clientX, event.clientY)
    if (!point) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    dragStateRef.current = {
      kind,
      handle,
      startPoint: point,
      originRect: { ...rect },
    }
  }

  const handlePointerMove = (event) => {
    const drag = dragStateRef.current
    if (!drag) return
    event.preventDefault()
    event.stopPropagation()
    const point = toImagePercent(event.clientX, event.clientY)
    if (!point) return

    if (drag.kind === 'move') {
      const dx = point.x - drag.startPoint.x
      const dy = point.y - drag.startPoint.y
      onUpdateCoordinates(moveRect(drag.originRect, dx, dy))
    } else if (drag.kind === 'resize') {
      onUpdateCoordinates(resizeRect(drag.originRect, drag.handle, point, 4))
    }
  }

  const endInteraction = (event) => {
    if (!dragStateRef.current) return
    event.stopPropagation()
    dragStateRef.current = null
  }

  return (
    <div
      style={{
        left: `${rect.x}%`,
        top: `${rect.y}%`,
        width: `${rect.width}%`,
        height: `${rect.height}%`,
      }}
      onPointerDown={startInteraction('move')}
      onPointerMove={handlePointerMove}
      onPointerUp={endInteraction}
      onPointerCancel={endInteraction}
      aria-label={`Move or resize ${selection.areaName}`}
      className="pointer-events-auto absolute z-20 cursor-move touch-none border-2 border-cream"
    >
      {HANDLES.map((handle) => (
        <span
          key={handle.key}
          role="slider"
          aria-label={`Resize ${selection.areaName} ${handle.key} corner`}
          aria-valuenow={Math.round(rect.width)}
          onPointerDown={startInteraction('resize', handle.key)}
          onPointerMove={handlePointerMove}
          onPointerUp={endInteraction}
          onPointerCancel={endInteraction}
          className={`absolute h-3.5 w-3.5 rounded-full border border-deep-walnut bg-cream shadow-sm touch-none ${handle.className}`}
        />
      ))}
    </div>
  )
}
