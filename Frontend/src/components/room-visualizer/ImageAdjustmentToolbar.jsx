import {
  Maximize2,
  RotateCcw,
  RotateCw,
  Scan,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

export function ImageAdjustmentToolbar({
  rotationDeg,
  zoom,
  minZoom = 0.75,
  maxZoom = 2.5,
  onRotateLeft,
  onRotateRight,
  onResetRotation,
  onZoomIn,
  onZoomOut,
  onFitToScreen,
  onOpenFullscreen,
}) {
  const btnClass =
    'inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/16 bg-cream text-charcoal transition-colors hover:border-walnut hover:bg-beige/45 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div
      role="toolbar"
      aria-label="Image view adjustments"
      className="flex flex-wrap items-center justify-between gap-2 border-x border-t border-charcoal/14 bg-beige/30 px-3 py-2"
    >
      {/* Rotation Controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onRotateLeft}
          title="Rotate left 90°"
          aria-label="Rotate image left"
          className={btnClass}
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={onRotateRight}
          title="Rotate right 90°"
          aria-label="Rotate image right"
          className={btnClass}
        >
          <RotateCw className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
        {rotationDeg !== 0 && (
          <button
            type="button"
            onClick={onResetRotation}
            className="cursor-pointer border border-charcoal/16 bg-cream px-2 py-1 font-sans text-[10px] uppercase tracking-[0.14em] text-deep-walnut transition-colors hover:border-walnut"
          >
            Reset ({rotationDeg}°)
          </button>
        )}
      </div>

      {/* Zoom Controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={zoom <= minZoom}
          onClick={onZoomOut}
          title="Zoom out"
          aria-label="Zoom out"
          className={btnClass}
        >
          <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
        <span className="min-w-[44px] text-center font-sans text-[11px] font-medium text-charcoal/80">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          disabled={zoom >= maxZoom}
          onClick={onZoomIn}
          title="Zoom in"
          aria-label="Zoom in"
          className={btnClass}
        >
          <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={onFitToScreen}
          title="Fit to screen"
          aria-label="Fit image to screen"
          className="inline-flex h-8 cursor-pointer items-center gap-1 border border-charcoal/16 bg-cream px-2.5 font-sans text-[10px] uppercase tracking-[0.14em] text-charcoal transition-colors hover:border-walnut hover:bg-beige/45"
        >
          <Scan className="h-3 w-3" strokeWidth={1.5} />
          <span className="hidden sm:inline">Fit</span>
        </button>
        {onOpenFullscreen && (
          <button
            type="button"
            onClick={onOpenFullscreen}
            title="Full-screen preview"
            aria-label="Open full-screen preview"
            className={btnClass}
          >
            <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        )}
      </div>
    </div>
  )
}
