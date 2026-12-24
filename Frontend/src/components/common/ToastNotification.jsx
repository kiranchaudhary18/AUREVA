import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useStore } from '../../hooks/useStore'

export function ToastNotification() {
  const { toastMessage, dismissToast } = useStore()

  return (
    <div
      className="pointer-events-none fixed bottom-6 right-6 z-50"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key={toastMessage}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex items-center gap-3.5 border border-cream/15 bg-charcoal px-5 py-3.5 text-cream shadow-[0_14px_32px_rgba(41,37,31,0.22)]"
          >
            <Check className="h-4 w-4 shrink-0 text-beige" strokeWidth={1.6} />
            <span className="font-sans text-[12.5px] tracking-[0.03em]">
              {toastMessage}
            </span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="ml-1 inline-flex h-6 w-6 cursor-pointer items-center justify-center text-cream/65 transition-colors hover:text-cream"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
