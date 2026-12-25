import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'
import { ROOM_CAMERA_CONFIG } from '../constants/roomCameraConfig'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

/**
 * Minimal Step 7 floating furniture selection card.
 * Intentionally excludes prices, full product details, and Add to Cart (reserved for Step 8).
 */
export function FurnitureSelectionCard({ asset, onClose }) {
  const prefersReducedMotion = useReducedMotion()
  const roomLabel = asset?.roomId
    ? ROOM_CAMERA_CONFIG[asset.roomId]?.label || asset.roomId
    : ''
  const hasLinkedProduct = Boolean(asset?.productSlug)

  return (
    <AnimatePresence>
      {asset && (
        <motion.aside
          key={asset.furnitureId || asset.id}
          role="dialog"
          aria-label={`Selected furniture: ${asset.displayName}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12, x: 0 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
          className="pointer-events-auto w-full max-w-[300px] border border-charcoal/16 bg-cream/95 p-5 shadow-[0_16px_40px_rgba(41,37,31,0.12)] backdrop-blur-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-sans text-[9.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                Selected Furniture
              </p>
              <h2 className="mt-1 font-serif text-[1.45rem] font-normal leading-tight text-charcoal">
                {asset.displayName}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close selection card"
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border border-charcoal/15 bg-white text-charcoal transition-colors hover:border-charcoal"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <dl className="mt-4 space-y-1.5 border-t border-charcoal/10 pt-3.5 font-sans text-[12px]">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-charcoal/58">Room</dt>
              <dd className="font-medium text-charcoal">{roomLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-charcoal/58">Category</dt>
              <dd className="font-medium text-charcoal">{asset.category}</dd>
            </div>
          </dl>

          <div className="mt-4 pt-1">
            {hasLinkedProduct ? (
              <button
                type="button"
                disabled
                title="Full product details panel will be connected in Step 8"
                className="inline-flex h-10 w-full cursor-not-allowed items-center justify-center gap-1.5 bg-charcoal/85 px-4 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-cream/90 opacity-85"
              >
                <span>View Product (Step 8)</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            ) : (
              <div className="border border-charcoal/14 bg-beige/45 px-3 py-2 text-center font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal/65">
                Styling Piece &bull; Coming Soon
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
