import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useLockBodyScroll } from '../../hooks/useScrollState'

/**
 * Reusable modal for saving/renaming a working room design OR confirming
 * deletion of a saved design/version.
 * Never persists sensitive user images to localStorage.
 */
export function SaveDesignModal({
  isOpen,
  mode = 'save', // 'save' | 'rename' | 'delete'
  initialTitle = '',
  targetLabel = 'this design',
  onClose,
  onConfirm,
}) {
  const [title, setTitle] = useState(initialTitle)
  const [error, setError] = useState('')

  useLockBodyScroll(isOpen)

  useEffect(() => {
    if (!isOpen) return
    setTitle(initialTitle)
    setError('')
  }, [isOpen, initialTitle])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const handleSubmit = (event) => {
    event.preventDefault()
    if (mode === 'delete') {
      onConfirm?.()
      onClose()
      return
    }
    const trimmed = title.trim()
    if (trimmed.length < 2) {
      setError('Please enter a design name (at least 2 characters).')
      return
    }
    onConfirm?.(trimmed)
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-charcoal/52"
          />

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md border border-charcoal/15 bg-cream p-7 shadow-[0_24px_60px_rgba(41,37,31,0.24)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center text-charcoal/60 hover:text-charcoal"
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>

            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
              {mode === 'delete'
                ? 'Confirm Removal'
                : mode === 'rename'
                  ? 'Rename Design'
                  : 'Save Draft'}
            </p>
            <h4 className="mt-1.5 font-serif text-[1.8rem] font-normal text-charcoal">
              {mode === 'delete'
                ? 'Remove This Design?'
                : mode === 'rename'
                  ? 'Update Design Name'
                  : 'Save Current Design'}
            </h4>

            {mode === 'delete' ? (
              <p className="mt-3 font-sans text-[13.5px] leading-relaxed text-charcoal/76">
                Are you sure you want to remove {targetLabel}? This action cannot
                be undone.
              </p>
            ) : (
              <div className="mt-5">
                <label
                  htmlFor="design-title-input"
                  className="block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70"
                >
                  Design Name
                </label>
                <input
                  id="design-title-input"
                  type="text"
                  maxLength={80}
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value)
                    if (error) setError('')
                  }}
                  placeholder="e.g. Sunlit Living Room Concept"
                  className="mt-1.5 h-11 w-full border border-charcoal/20 bg-white px-3.5 font-sans text-[13.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
                />
                {error && (
                  <p role="alert" className="mt-1.5 font-sans text-[12px] text-deep-walnut">
                    {error}
                  </p>
                )}
                <p className="mt-2 font-sans text-[11.5px] text-charcoal/58">
                  Kept in your current studio session only — account history
                  syncs to MongoDB once connected.
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 cursor-pointer items-center justify-center border border-charcoal/25 px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex h-11 cursor-pointer items-center justify-center bg-charcoal px-6 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-deep-walnut"
              >
                {mode === 'delete'
                  ? 'Confirm Delete'
                  : mode === 'rename'
                    ? 'Save Name'
                    : 'Save Draft'}
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  )
}
