import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import { ImageLightbox } from './ImageLightbox'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function ProductGallery({
  images,
  activeIndex,
  onChangeIndex,
  productName,
}) {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  const [isZooming, setIsZooming] = useState(false)
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 })

  const currentSlide = images[activeIndex] || images[0]

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    setZoomOrigin({ x, y })
  }

  const handlePrev = () => {
    onChangeIndex((activeIndex - 1 + images.length) % images.length)
  }

  const handleNext = () => {
    onChangeIndex((activeIndex + 1) % images.length)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image Frame */}
      <div
        onMouseEnter={() => setIsZooming(true)}
        onMouseLeave={() => setIsZooming(false)}
        onMouseMove={handleMouseMove}
        className="group relative aspect-square w-full overflow-hidden bg-white"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentSlide.src}-${activeIndex}`}
            initial={{ opacity: 0.25, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
            className="h-full w-full"
          >
            <img
              src={currentSlide.src}
              alt={`${productName} — ${currentSlide.label}`}
              onClick={() => setIsLightboxOpen(true)}
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                transform: isZooming ? 'scale(1.55)' : 'scale(1)',
              }}
              className="h-full w-full cursor-zoom-in object-cover transition-transform duration-200 ease-out"
            />
          </motion.div>
        </AnimatePresence>

        {/* Slide Label & Counter */}
        <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 bg-cream/92 px-3 py-1.5 font-sans text-[10.5px] uppercase tracking-[0.18em] text-charcoal">
          <span>{String(activeIndex + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}</span>
          <span className="text-charcoal/35">&bull;</span>
          <span className="text-deep-walnut">{currentSlide.label}</span>
        </div>

        {/* Fullscreen Trigger */}
        <button
          type="button"
          onClick={() => setIsLightboxOpen(true)}
          aria-label="Open full-screen image viewer"
          className="absolute right-4 top-4 inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-charcoal/15 bg-cream/92 text-charcoal transition-colors duration-300 hover:border-charcoal hover:bg-charcoal hover:text-cream"
        >
          <Maximize2 className="h-4 w-4" strokeWidth={1.45} />
        </button>

        {/* Prev / Next Navigation */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous image"
          className="absolute left-3.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-charcoal/15 bg-cream/90 text-charcoal transition-all duration-300 hover:border-charcoal hover:bg-charcoal hover:text-cream lg:opacity-0 lg:group-hover:opacity-100"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next image"
          className="absolute right-3.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-charcoal/15 bg-cream/90 text-charcoal transition-all duration-300 hover:border-charcoal hover:bg-charcoal hover:text-cream lg:opacity-0 lg:group-hover:opacity-100"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Thumbnails */}
      <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
        {images.map((slide, idx) => {
          const isActive = idx === activeIndex
          return (
            <button
              key={`${slide.label}-${idx}`}
              type="button"
              onClick={() => onChangeIndex(idx)}
              aria-label={`View ${slide.label}`}
              aria-current={isActive ? 'true' : undefined}
              className={`relative aspect-square cursor-pointer overflow-hidden border bg-white transition-all duration-300 ${
                isActive
                  ? 'border-deep-walnut ring-1 ring-deep-walnut'
                  : 'border-charcoal/12 opacity-75 hover:border-charcoal/40 hover:opacity-100'
              }`}
            >
              <img
                src={slide.src}
                alt={slide.label}
                className="h-full w-full object-cover"
              />
            </button>
          )
        })}
      </div>

      {/* Fullscreen Lightbox */}
      <ImageLightbox
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        images={images}
        activeIndex={activeIndex}
        onChangeIndex={onChangeIndex}
        productName={productName}
      />
    </div>
  )
}
