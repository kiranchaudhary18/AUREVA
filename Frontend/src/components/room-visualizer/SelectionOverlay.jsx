import {
  getSelectionAnchor,
  polygonPointsToSvgString,
} from '../../utils/coordinateMapping'

/**
 * Renders saved rectangle and polygon placement overlays strictly inside the
 * transformed image stage so markers stay pinned across zoom, rotation, and resize.
 */
export function SelectionOverlay({
  selections,
  activeSelectionId,
  showSelections = true,
  rotationDeg = 0,
  onSelectArea,
  readOnly = false,
}) {
  if (!showSelections || !selections || selections.length === 0) return null

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {/* SVG Layer for Polygon Boundaries */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        {selections.map((sel) => {
          if (sel.selectionType !== 'polygon') return null
          const pts = sel.coordinates?.points || []
          if (pts.length < 3) return null
          const isActive = sel.selectionId === activeSelectionId

          return (
            <polygon
              key={sel.selectionId}
              points={polygonPointsToSvgString(pts)}
              fill={isActive ? 'rgba(104, 75, 56, 0.30)' : 'rgba(164, 124, 89, 0.22)'}
              stroke={isActive ? '#F4EFE6' : '#E4D5C2'}
              strokeWidth={isActive ? '0.65' : '0.45'}
              strokeDasharray={isActive ? 'none' : '1.4 1'}
              vectorEffect="non-scaling-stroke"
              onClick={
                readOnly
                  ? undefined
                  : (event) => {
                      event.stopPropagation()
                      onSelectArea?.(sel.selectionId)
                    }
              }
              className={readOnly ? '' : 'pointer-events-auto cursor-pointer'}
            />
          )
        })}
      </svg>

      {/* HTML Layer for Rectangles & Numbered Badges */}
      {selections.map((sel, index) => {
        const isActive = sel.selectionId === activeSelectionId
        const number = index + 1

        if (sel.selectionType === 'rectangle') {
          const { x, y, width, height } = sel.coordinates || {}
          return (
            <div
              key={sel.selectionId}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `${width}%`,
                height: `${height}%`,
              }}
              onClick={
                readOnly
                  ? undefined
                  : (event) => {
                      event.stopPropagation()
                      onSelectArea?.(sel.selectionId)
                    }
              }
              className={`absolute transition-colors ${
                readOnly ? '' : 'pointer-events-auto cursor-pointer'
              } ${
                isActive
                  ? 'border-2 border-cream bg-deep-walnut/28 shadow-[0_0_0_1px_rgba(41,37,31,0.55)]'
                  : 'border border-dashed border-beige bg-walnut/20 shadow-[0_0_0_1px_rgba(41,37,31,0.4)] hover:bg-walnut/28'
              }`}
            >
              {/* Counter-rotated badge so text stays upright when image rotates */}
              <div
                style={{
                  transform: `rotate(${-rotationDeg}deg)`,
                  transformOrigin: 'top left',
                }}
                className="pointer-events-none inline-flex items-center gap-1.5 whitespace-nowrap bg-deep-walnut px-2 py-0.5 text-cream shadow-sm"
              >
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-cream font-sans text-[9.5px] font-semibold text-charcoal">
                  {number}
                </span>
                <span className="font-sans text-[9.5px] font-medium uppercase tracking-[0.14em]">
                  {sel.areaName}
                </span>
              </div>
            </div>
          )
        }

        // Polygon numbered label anchored at centroid
        const anchor = getSelectionAnchor(sel)
        return (
          <button
            key={sel.selectionId}
            type="button"
            disabled={readOnly}
            onClick={(event) => {
              event.stopPropagation()
              onSelectArea?.(sel.selectionId)
            }}
            style={{
              left: `${anchor.x}%`,
              top: `${anchor.y}%`,
              transform: `translate(-50%, -50%) rotate(${-rotationDeg}deg)`,
            }}
            className={`absolute inline-flex items-center gap-1.5 whitespace-nowrap px-2 py-0.5 text-cream shadow-sm ${
              readOnly ? 'pointer-events-none' : 'pointer-events-auto cursor-pointer'
            } ${isActive ? 'bg-charcoal ring-1 ring-cream' : 'bg-deep-walnut/92'}`}
          >
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-cream font-sans text-[9.5px] font-semibold text-charcoal">
              {number}
            </span>
            <span className="font-sans text-[9.5px] font-medium uppercase tracking-[0.14em]">
              {sel.areaName}
            </span>
          </button>
        )
      })}
    </div>
  )
}
