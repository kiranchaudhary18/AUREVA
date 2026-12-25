import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  Palette,
  Sparkles,
  X,
} from 'lucide-react'
import { formatINR } from '../../../../utils/formatCurrency'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import { WELCOME_SPEAKER } from '../../constants/welcomeFlow'

/**
 * Floating bottom walkthrough dock displayed during Step 16 Final Home Tour.
 * Shows the active room name, grounded representative dialogue reflecting the
 * visitor's latest selected/customized pieces, and direct Edit / Next / Summary actions.
 */
export function FinalTourDock({
  finalTour,
  liveProducts = {},
  onEditRoomFurniture,
  onOpenCollection,
}) {
  const prefersReducedMotion = useReducedMotion()
  if (!finalTour?.isActive || !finalTour.activeStop) return null

  const {
    stops,
    activeStop,
    currentIndex,
    nextStop,
    previousStop,
    goToStop,
    openSummary,
    exitFinalTour,
  } = finalTour

  const isLast = currentIndex >= stops.length - 1

  return (
    <motion.section
      role="region"
      aria-label="Final Home Tour Walkthrough"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
      className="pointer-events-auto mx-auto w-full max-w-4xl overflow-hidden border border-charcoal/16 bg-cream/97 shadow-[0_24px_60px_rgba(41,37,31,0.22)] backdrop-blur-md"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal/10 px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-4 w-4 text-walnut" strokeWidth={1.5} />
          <div>
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-deep-walnut">
              Final Dream Home Tour &bull; Room {currentIndex + 1} of {stops.length}
            </p>
            <p className="font-sans text-[10px] text-charcoal/60">
              Showing your latest arrangements &amp; customized finishes
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openSummary}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-deep-walnut/40 bg-beige/40 px-3 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-deep-walnut hover:border-deep-walnut"
          >
            <ClipboardCheck className="h-3 w-3" strokeWidth={1.6} />
            <span>View Summary</span>
          </button>
          <button
            type="button"
            onClick={exitFinalTour}
            aria-label="Exit final tour"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal hover:border-charcoal"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Room Switcher Tabs */}
      <div className="flex gap-1.5 overflow-x-auto border-b border-charcoal/10 bg-white/60 px-5 py-2 sm:px-6">
        {stops.map((stop, idx) => (
          <button
            key={stop.roomId}
            type="button"
            onClick={() => goToStop(idx)}
            aria-current={idx === currentIndex ? 'step' : undefined}
            className={`shrink-0 cursor-pointer border px-3 py-1 font-sans text-[10px] font-medium tracking-[0.06em] transition-colors ${
              idx === currentIndex
                ? 'border-deep-walnut bg-deep-walnut text-cream'
                : 'border-charcoal/16 bg-white text-charcoal/80 hover:border-walnut'
            }`}
          >
            {stop.label} ({stop.entries.length})
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="px-5 py-4 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStop.roomId}
            initial={prefersReducedMotion ? false : { opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-3"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-[1.45rem] font-normal text-charcoal sm:text-[1.65rem]">
                {activeStop.label}
              </h2>
              {activeStop.estimatedSubtotal > 0 && (
                <p className="font-sans text-[11.5px] font-medium text-deep-walnut">
                  Room Estimate: {formatINR(activeStop.estimatedSubtotal)}
                </p>
              )}
            </div>

            <p className="font-sans text-[13px] leading-relaxed text-charcoal/85">
              <strong className="font-medium text-deep-walnut">
                {WELCOME_SPEAKER.name}:
              </strong>{' '}
              &ldquo;{activeStop.dialogue}&rdquo;
            </p>

            {/* Selected Items Preview Chips */}
            {activeStop.entries.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeStop.entries.map((entry) => {
                  const prod = liveProducts[entry.productSlug] || liveProducts[entry.productId]
                  const label = prod?.name || entry.productSlug
                  return (
                    <button
                      key={entry.entryKey}
                      type="button"
                      onClick={() => onEditRoomFurniture?.(entry)}
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-charcoal/16 bg-white px-2.5 py-1 font-sans text-[10.5px] text-charcoal hover:border-deep-walnut hover:text-deep-walnut"
                    >
                      <span>{label}</span>
                      {entry.selectedColor && (
                        <span className="text-charcoal/55">&middot; {entry.selectedColor}</span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-charcoal/10 bg-cream px-5 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={currentIndex <= 0}
            onClick={previousStop}
            className="inline-flex h-9 cursor-pointer items-center gap-1 border border-charcoal/20 bg-white px-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal disabled:opacity-40"
          >
            <ArrowLeft className="h-3 w-3" strokeWidth={1.5} />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCollection?.()}
            className="inline-flex h-9 cursor-pointer items-center gap-1 border border-charcoal/20 bg-white px-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal hover:border-deep-walnut"
          >
            <span>Selected Products</span>
          </button>

          {activeStop.entries[0] && (
            <button
              type="button"
              onClick={() => onEditRoomFurniture?.(activeStop.entries[0])}
              className="inline-flex h-9 cursor-pointer items-center gap-1 border border-walnut/45 bg-beige/35 px-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-deep-walnut hover:border-deep-walnut"
            >
              <Palette className="h-3 w-3" strokeWidth={1.5} />
              <span>Edit / Customize</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={nextStop}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 bg-charcoal px-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-cream hover:bg-deep-walnut"
        >
          <span>{isLast ? 'Final Consultation Summary' : 'Next Room'}</span>
          <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
        </button>
      </div>
    </motion.section>
  )
}
