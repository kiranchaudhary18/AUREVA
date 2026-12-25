import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  Bookmark,
  Download,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react'
import { EDITORIAL_EASE } from '../../constants/animationConfig'

/**
 * Premium full-screen completion experience overlaid delicately over the
 * live 3D house preview (Step 16). Preserves the visitor's saved collection.
 */
export function FinalCompletionScreen({
  finalTour,
  onOpenCollection,
  onExploreAgain,
}) {
  const prefersReducedMotion = useReducedMotion()
  const isOpen = Boolean(finalTour?.isCompletionOpen)

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Your Dream Home, Thoughtfully Designed"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-charcoal/42 p-6 backdrop-blur-[3px]"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 14 }}
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            className="w-full max-w-2xl border border-beige/60 bg-cream/96 px-8 py-12 text-center shadow-[0_36px_90px_rgba(41,37,31,0.34)] sm:px-12"
          >
            <p className="font-serif text-[1.05rem] tracking-[0.28em] text-walnut">
              AUREVA
            </p>
            <div className="mx-auto my-5 h-px w-16 bg-walnut/55" />
            <h2 className="font-serif text-[2rem] font-normal leading-tight text-charcoal sm:text-[2.6rem]">
              Your Dream Home, Thoughtfully Designed.
            </h2>
            <p className="mx-auto mt-4 max-w-lg font-sans text-[14px] leading-relaxed text-charcoal/74">
              Every room, every detail and every piece of furniture reflects the
              way you want to live. Your saved collection remains ready whenever
              you wish to revisit or complete your order.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  finalTour.exitFinalTour()
                  onOpenCollection?.()
                }}
                className="inline-flex h-11 cursor-pointer items-center gap-2 border border-deep-walnut/50 bg-beige/45 px-5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-deep-walnut hover:border-deep-walnut hover:bg-beige/75"
              >
                <Bookmark className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>View My Collection</span>
              </button>

              <Link
                to="/cart"
                className="inline-flex h-11 items-center gap-2 bg-charcoal px-6 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-cream hover:bg-deep-walnut"
              >
                <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Go to Cart</span>
              </Link>

              <button
                type="button"
                disabled={finalTour.isDownloadingPdf}
                onClick={finalTour.downloadPdf}
                className="inline-flex h-11 cursor-pointer items-center gap-2 border border-charcoal/22 bg-white px-5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-deep-walnut disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>{finalTour.isDownloadingPdf ? 'Generating...' : 'Download PDF'}</span>
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-5 font-sans text-[11px] uppercase tracking-[0.16em] text-charcoal/65">
              <button
                type="button"
                onClick={() => {
                  finalTour.exitFinalTour()
                  onExploreAgain?.()
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 hover:text-deep-walnut"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Explore Again</span>
              </button>

              <button
                type="button"
                onClick={finalTour.openSummary}
                className="cursor-pointer hover:text-deep-walnut"
              >
                Back to Summary
              </button>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 hover:text-deep-walnut"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Return Home</span>
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
