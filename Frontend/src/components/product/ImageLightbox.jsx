import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useLockBodyScroll } from '../../hooks/useScrollState'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function ImageLightbox({
  isOpen,
  onClose,
  images,
  activeIndex,
  onChangeIndex,
  productName,
}) {
  useLockBodyScroll(isOpen)

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % images.length)
      }
      if (event.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + images.length) % images.length)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, activeIndex, images.length, onChangeIndex])

  const currentSlide = images[activeIndex] || images[0]

  return (
    <AnimatePresence>
      {isOpen && currentSlide && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} full-screen gallery`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-charcoal/95 p-4 text-cream sm:p-8"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            <div>
              <p className="font-sans text-[10.5px] uppercase tracking-[0.24em] text-beige">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(images.length).padStart(2, '0')} &mdash;{' '}
                {currentSlide.label}
              </p>
              <p className="mt-1 font-serif text-xl text-cream sm:text-2xl">
                {productName}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close full-screen viewer"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-cream/25 text-cream transition-colors hover:border-cream hover:bg-cream hover:text-charcoal"
            >
              <X className="h-5 w-5" strokeWidth={1.45} />
            </button>
          </div>

          {/* Main Image Stage */}
          <div className="relative my-6 flex flex-1 items-center justify-center overflow-hidden">
            <button
              type="button"
              onClick={() =>
                onChangeIndex((activeIndex - 1 + images.length) % images.length)
              }
              aria-label="Previous image"
              className="absolute left-0 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-cream/25 bg-charcoal/60 text-cream transition-colors hover:border-cream hover:bg-cream hover:text-charcoal sm:left-2"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.45} />
            </button>

            <AnimatePresence mode="wait">
              <motion.img
                key={`${currentSlide.src}-${activeIndex}`}
                src={currentSlide.src}
                alt={`${productName} — ${currentSlide.label}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                className="max-h-[70svh] w-auto max-w-full object-contain"
              />
            </AnimatePresence>

            <button
              type="button"
              onClick={() => onChangeIndex((activeIndex + 1) % images.length)}
              aria-label="Next image"
              className="absolute right-0 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-cream/25 bg-charcoal/60 text-cream transition-colors hover:border-cream hover:bg-cream hover:text-charcoal sm:right-2"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.45} />
            </button>
          </div>

          {/* Thumbnail Strip */}
          <div className="flex items-center justify-center gap-2.5 overflow-x-auto pb-1">
            {images.map((slide, idx) => (
              <button
                key={`${slide.label}-${idx}`}
                type="button"
                onClick={() => onChangeIndex(idx)}
                aria-label={`View ${slide.label}`}
                className={`h-14 w-14 shrink-0 cursor-pointer overflow-hidden border transition-all sm:h-16 sm:w-16 ${
                  idx === activeIndex
                    ? 'border-cream opacity-100'
                    : 'border-cream/20 opacity-55 hover:opacity-90'
                }`}
              >
                <img
                  src={slide.src}
                  alt={slide.label}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
