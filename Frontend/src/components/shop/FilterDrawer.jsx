import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useLockBodyScroll } from '../../hooks/useScrollState'
import { FilterControls } from './FilterSidebar'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function FilterDrawer({ isOpen, onClose, totalFound, ...filterProps }) {
  useLockBodyScroll(isOpen)

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          {/* Scrim */}
          <motion.button
            type="button"
            aria-label="Close filters"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-charcoal/45"
          />

          {/* Panel */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
            className="relative flex h-full w-full max-w-[360px] flex-col bg-cream shadow-[0_18px_48px_rgba(41,37,31,0.2)]"
          >
            <div className="flex items-center justify-between border-b border-charcoal/12 px-6 py-5">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-deep-walnut">
                Filter Collection
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close filters"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-end text-charcoal transition-colors hover:text-walnut"
              >
                <X className="h-5 w-5" strokeWidth={1.45} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <FilterControls {...filterProps} />
            </div>

            <div className="border-t border-charcoal/12 bg-cream px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="w-full cursor-pointer bg-charcoal py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:bg-deep-walnut"
              >
                Show {totalFound} {totalFound === 1 ? 'Piece' : 'Pieces'}
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
