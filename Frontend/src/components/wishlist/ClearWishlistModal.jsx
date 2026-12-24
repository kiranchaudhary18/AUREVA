import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

export function ClearWishlistModal({
  isOpen,
  count,
  isClearing,
  onClose,
  onConfirm,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-wishlist-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.button
            type="button"
            aria-label="Cancel clearing wishlist"
            onClick={() => !isClearing && onClose()}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-charcoal/50"
          />

          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full max-w-md border border-charcoal/15 bg-cream p-7 shadow-[0_20px_56px_rgba(41,37,31,0.22)] sm:p-8"
          >
            <button
              type="button"
              disabled={isClearing}
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center text-charcoal/60 transition-colors hover:text-charcoal"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-walnut">
              Confirm Action
            </p>
            <h3
              id="clear-wishlist-title"
              className="mt-2 font-serif text-[1.8rem] font-normal leading-tight text-charcoal"
            >
              Clear Your Wishlist?
            </h3>
            <p className="mt-3 font-sans text-[13.5px] leading-relaxed text-charcoal/74">
              This will remove all{' '}
              <span className="font-medium text-charcoal">
                {count} {count === 1 ? 'saved piece' : 'saved pieces'}
              </span>{' '}
              from your wishlist. You can always save them again while browsing.
            </p>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                disabled={isClearing}
                onClick={onConfirm}
                className="flex-1 cursor-pointer bg-charcoal px-5 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut disabled:opacity-60"
              >
                {isClearing ? 'Clearing...' : 'Clear All'}
              </button>
              <button
                type="button"
                disabled={isClearing}
                onClick={onClose}
                className="flex-1 cursor-pointer border border-charcoal/25 px-5 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal"
              >
                Keep Saved
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
