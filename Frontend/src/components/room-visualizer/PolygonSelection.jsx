import { polygonPointsToSvgString } from '../../utils/coordinateMapping'

/**
 * Renders the in-progress freeform polygon points and closing boundary preview
 * inside the shared transformed image stage.
 */
export function PolygonSelection({
  points = [],
  onClosePolygon,
}) {
  if (points.length === 0) return null

  const first = points[0]
  const canClose = points.length >= 3

  return (
    <div className="pointer-events-none absolute inset-0 z-30">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        {points.length >= 2 && (
          <polyline
            points={polygonPointsToSvgString(points)}
            fill={canClose ? 'rgba(104, 75, 56, 0.24)' : 'none'}
            stroke="#F4EFE6"
            strokeWidth="0.65"
            strokeDasharray="1.6 1"
            vectorEffect="non-scaling-stroke"
          />
        )}
        {canClose && (
          <polygon
            points={polygonPointsToSvgString(points)}
            fill="rgba(164, 124, 89, 0.16)"
            stroke="none"
          />
        )}
      </svg>

      {points.map((pt, index) => {
        const isStart = index === 0 && canClose
        return (
          <button
            key={`${pt.x}-${pt.y}-${index}`}
            type="button"
            disabled={!isStart}
            onPointerDown={(event) => {
              if (isStart) event.stopPropagation()
            }}
            onClick={(event) => {
              event.stopPropagation()
              if (isStart) onClosePolygon?.()
            }}
            style={{
              left: `${pt.x}%`,
              top: `${pt.y}%`,
            }}
            title={isStart ? 'Click first point to close polygon' : `Point ${index + 1}`}
            aria-label={isStart ? 'Close polygon area' : `Polygon point ${index + 1}`}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-deep-walnut shadow-sm ${
              isStart
                ? 'pointer-events-auto h-4 w-4 cursor-pointer bg-walnut ring-2 ring-cream'
                : 'pointer-events-none h-2.5 w-2.5 bg-cream'
            }`}
          />
        )
      })}
    </div>
  )
}
