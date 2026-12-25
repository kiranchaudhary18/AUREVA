import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import exploreHomePromoImg from '../../assets/images/explore-home-promo.jpg'
import { isOfferActive, parseOfferDate } from '../../hooks/useActiveOffer'
import { useOffer } from '../../hooks/useOffer'
import { useLockBodyScroll } from '../../hooks/useScrollState'
import { useStore } from '../../hooks/useStore'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]
const AUTO_SLIDE_MS = 4000

const EXPLORE_HOME_POPUP_SLIDE = {
  id: 'explore-3d-home-promo',
  isExperienceSlide: true,
  eyebrow: 'Interactive Experience',
  title: 'Explore 3D Home',
  discountLabel: 'Virtual Home Visit',
  subtitle: 'Step Inside a World Designed Around You.',
  description:
    'Walk through thoughtfully designed rooms in 3D, customize finishes, explore real AUREVA pieces, and build your Dream Home collection.',
  bannerImage: exploreHomePromoImg,
  ctaText: 'Explore 3D Home',
  targetRoute: '/explore-home',
  metaLabel: 'Complete Home · Living · Bedroom · Dining · Office',
}

function formatShortDate(dateValue) {
  const ms = parseOfferDate(dateValue)
  if (ms === null || Number.isNaN(ms)) return null
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(ms))
}

export function OfferPopup() {
  const navigate = useNavigate()
  const { activeOffers, isPopupOpen, setIsPopupOpen, dismissOffer } = useOffer()
  const { quickViewProduct, isSearchOpen, isMobileMenuOpen } = useStore()
  const prefersReducedMotion = useReducedMotion()

  const modalRef = useRef(null)
  const closeButtonRef = useRef(null)
  const previousFocusRef = useRef(null)
  const isAutoFocusingRef = useRef(false)

  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocusInside, setIsFocusInside] = useState(false)
  const [isTabHidden, setIsTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden,
  )

  const slides = useMemo(
    () => [EXPLORE_HOME_POPUP_SLIDE, ...activeOffers],
    [activeOffers],
  )
  const offerCount = slides.length
  const safeIndex = offerCount > 0 ? currentIndex % offerCount : 0
  const currentOffer = offerCount > 0 ? slides[safeIndex] : null
  const hasMultipleOffers = offerCount > 1

  const hasConflictingOverlay = Boolean(
    quickViewProduct || isSearchOpen || isMobileMenuOpen,
  )

  const isVisible = Boolean(
    isPopupOpen &&
      currentOffer &&
      (currentOffer.isExperienceSlide || isOfferActive(currentOffer)) &&
      !hasConflictingOverlay,
  )

  useLockBodyScroll(isVisible)

  const goToSlide = useCallback(
    (nextIndex, nextDirection) => {
      if (offerCount <= 1) return
      const wrapped = ((nextIndex % offerCount) + offerCount) % offerCount
      setDirection(nextDirection)
      setCurrentIndex(wrapped)
    },
    [offerCount],
  )

  const handleNext = useCallback(() => {
    goToSlide(safeIndex + 1, 1)
  }, [goToSlide, safeIndex])

  const handlePrevious = useCallback(() => {
    goToSlide(safeIndex - 1, -1)
  }, [goToSlide, safeIndex])

  // Pause auto-slide when browser tab is hidden
  useEffect(() => {
    const handleVisibilityChange = () => setIsTabHidden(document.hidden)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  // Single non-overlapping 4000ms auto-slide timer; restarts on every slide change
  useEffect(() => {
    if (
      !isVisible ||
      !hasMultipleOffers ||
      isHovered ||
      isFocusInside ||
      isTabHidden
    ) {
      return undefined
    }

    const timerId = window.setTimeout(() => {
      setDirection(1)
      setCurrentIndex((prev) => (prev + 1) % offerCount)
    }, AUTO_SLIDE_MS)

    return () => window.clearTimeout(timerId)
  }, [
    isVisible,
    hasMultipleOffers,
    offerCount,
    safeIndex,
    isHovered,
    isFocusInside,
    isTabHidden,
  ])

  // Close automatically if current offer expires while open
  useEffect(() => {
    if (!isVisible || !currentOffer || currentOffer.isExperienceSlide) return undefined
    const endMs = parseOfferDate(currentOffer.endDate)
    if (endMs === null || Number.isNaN(endMs)) return undefined

    const remaining = endMs - Date.now()
    if (remaining <= 0) {
      setIsPopupOpen(false)
      return undefined
    }
    if (remaining > 2_147_483_647) return undefined

    const expiryTimer = window.setTimeout(() => {
      setIsPopupOpen(false)
    }, remaining)

    return () => window.clearTimeout(expiryTimer)
  }, [isVisible, currentOffer, setIsPopupOpen])

  // Focus management and keyboard shortcuts (Escape / ArrowLeft / ArrowRight)
  useEffect(() => {
    if (!isVisible) return undefined

    previousFocusRef.current = document.activeElement
    const focusTimer = window.setTimeout(() => {
      isAutoFocusingRef.current = true
      closeButtonRef.current?.focus()
      isAutoFocusingRef.current = false
    }, 40)

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        dismissOffer()
      } else if (hasMultipleOffers && event.key === 'ArrowRight') {
        handleNext()
      } else if (hasMultipleOffers && event.key === 'ArrowLeft') {
        handlePrevious()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function'
      ) {
        previousFocusRef.current.focus()
      }
    }
  }, [isVisible, hasMultipleOffers, handleNext, handlePrevious, dismissOffer])

  // Reset transient hover/focus flags when closed
  useEffect(() => {
    if (!isVisible) {
      setIsHovered(false)
      setIsFocusInside(false)
    }
  }, [isVisible])

  const handleClose = () => {
    dismissOffer()
  }

  const handleClaim = () => {
    if (!currentOffer) return
    dismissOffer()
    if (currentOffer.targetRoute) {
      navigate(currentOffer.targetRoute)
      return
    }
    navigate(`/offers/${currentOffer.slug}`)
  }

  const handleFocusCapture = () => {
    if (isAutoFocusingRef.current) return
    setIsFocusInside(true)
  }

  const handleBlurCapture = (event) => {
    if (
      modalRef.current &&
      event.relatedTarget &&
      modalRef.current.contains(event.relatedTarget)
    ) {
      return
    }
    setIsFocusInside(false)
  }

  const formattedEndDate =
    currentOffer && !currentOffer.isExperienceSlide
      ? formatShortDate(currentOffer.endDate)
      : null
  const slideOffset = prefersReducedMotion ? 0 : 20

  return (
    <AnimatePresence>
      {isVisible && currentOffer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="offer-popup-title"
          aria-describedby="offer-popup-description"
        >
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            onClick={handleClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.28 }}
            className="fixed inset-0 bg-charcoal/60"
          />

          {/* Fixed-dimension Modal Card — prevents layout jumps when switching slides */}
          <motion.div
            ref={modalRef}
            onClick={(event) => event.stopPropagation()}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocusCapture={handleFocusCapture}
            onBlurCapture={handleBlurCapture}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 18, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.98 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.34,
              ease: EDITORIAL_EASE,
            }}
            className="relative z-10 grid w-full max-w-[940px] grid-cols-1 overflow-hidden border border-charcoal/12 bg-cream shadow-[0_28px_72px_rgba(41,37,31,0.3)] md:h-[550px] md:grid-cols-2"
          >
            {/* Top-right Close Button */}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleClose}
              aria-label="Close promotional offers"
              className="absolute right-4 top-4 z-30 inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/18 bg-cream/95 text-charcoal transition-colors duration-250 hover:border-charcoal hover:bg-charcoal hover:text-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-walnut focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>

            {/* Left / Top Fixed-Aspect Image Stack (cross-fades without unmounting box) */}
            <div className="relative h-[220px] w-full shrink-0 overflow-hidden bg-beige sm:h-[250px] md:h-full">
              {slides.map((offer, index) => {
                const isActive = index === safeIndex
                return (
                  <motion.img
                    key={offer.id}
                    src={offer.bannerImage}
                    alt={offer.title}
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0,
                      scale: isActive ? 1 : 1.04,
                    }}
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.5,
                      ease: EDITORIAL_EASE,
                    }}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 h-full w-full object-cover ${
                      isActive ? 'z-10' : 'z-0 pointer-events-none'
                    }`}
                  />
                )
              })}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(41,37,31,0.1) 0%, rgba(41,37,31,0.34) 100%)',
                }}
              />

              {/* Discount badge anchored bottom-right / slide counter bottom-left */}
              {hasMultipleOffers && (
                <div className="absolute bottom-4 left-4 z-30 border border-cream/35 bg-charcoal/70 px-3 py-1 font-sans text-[10.5px] font-medium tracking-[0.2em] text-cream tabular-nums">
                  {safeIndex + 1}/{offerCount}
                </div>
              )}
            </div>

            {/* Right / Bottom Fixed-Height Column — keeps CTA buttons anchored */}
            <div className="flex h-[360px] flex-col justify-between overflow-hidden px-6 py-6 sm:h-[345px] sm:px-9 sm:py-7 md:h-full md:px-11 md:py-10">
              {/* Fixed Brand Header */}
              <div className="shrink-0 text-center md:pr-8 md:text-left">
                <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.28em] text-walnut">
                  AUREVA &ndash; Furniture &amp; Living
                </p>
              </div>

              {/* Isolated Slide Viewport (absolute slides = zero height shift) */}
              <div className="relative my-3 min-h-0 flex-1 overflow-hidden">
                <AnimatePresence initial={false} custom={direction}>
                  <motion.div
                    key={currentOffer.id}
                    custom={direction}
                    initial={{ opacity: 0, x: direction * slideOffset }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -slideOffset }}
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.32,
                      ease: EDITORIAL_EASE,
                    }}
                    className="absolute inset-0 flex flex-col justify-center text-center md:text-left"
                  >
                    <p className="font-sans text-[10px] font-medium uppercase tracking-[0.24em] text-charcoal/58">
                      {currentOffer.eyebrow || 'Special Offer'}
                    </p>

                    <h2
                      id="offer-popup-title"
                      className="mt-2 line-clamp-2 font-serif text-[2rem] font-normal leading-[1.1] tracking-[-0.015em] text-charcoal sm:text-[2.35rem] md:text-[2.5rem]"
                    >
                      {currentOffer.title}
                    </h2>

                    {currentOffer.discountLabel && (
                      <p className="mt-3 font-serif text-[1.75rem] font-normal leading-none tracking-[0.03em] text-deep-walnut sm:text-[2.05rem]">
                        {currentOffer.discountLabel}
                      </p>
                    )}

                    {currentOffer.subtitle && (
                      <p className="mt-2 line-clamp-1 font-serif text-[1.05rem] italic text-charcoal/78">
                        {currentOffer.subtitle}
                      </p>
                    )}

                    <p
                      id="offer-popup-description"
                      className="mx-auto mt-3 line-clamp-3 max-w-sm font-sans text-[13.5px] leading-[1.7] text-charcoal/74 md:mx-0"
                    >
                      {currentOffer.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-sans text-[11px] uppercase tracking-[0.16em] text-charcoal/60 md:justify-start">
                      {currentOffer.metaLabel ? (
                        <span>{currentOffer.metaLabel}</span>
                      ) : (
                        <>
                          {Array.isArray(currentOffer.applicableCategories) &&
                            currentOffer.applicableCategories.length > 0 && (
                              <span>
                                {currentOffer.applicableCategories.join(' · ')}
                              </span>
                            )}
                          {formattedEndDate && (
                            <>
                              <span aria-hidden="true" className="text-walnut">
                                &bull;
                              </span>
                              <span>Demo ends {formattedEndDate}</span>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Anchored Actions + Multi-Offer Controls */}
              <div className="shrink-0 space-y-3.5 pt-1">
                <div className="flex flex-col gap-2">
                  <motion.button
                    type="button"
                    onClick={handleClaim}
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                    className="group inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 border border-charcoal bg-charcoal px-7 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:border-deep-walnut hover:bg-deep-walnut focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-walnut focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:h-12"
                  >
                    <span>{currentOffer.ctaText || 'Claim Offer'}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={1.5}
                    />
                  </motion.button>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex h-8 w-full cursor-pointer items-center justify-center font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal/66 transition-colors duration-250 hover:text-deep-walnut focus:outline-none focus-visible:underline"
                  >
                    Maybe Later
                  </button>
                </div>

                {hasMultipleOffers && (
                  <div className="flex items-center justify-between gap-4 border-t border-charcoal/12 pt-3">
                    <button
                      type="button"
                      onClick={handlePrevious}
                      aria-label="Previous offer"
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/18 bg-cream text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-walnut"
                    >
                      <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
                    </button>

                    <div
                      className="flex items-center gap-2"
                      role="tablist"
                      aria-label="Select promotional offer"
                    >
                      {slides.map((offer, index) => {
                        const isCurrent = index === safeIndex
                        return (
                          <button
                            key={offer.id}
                            type="button"
                            role="tab"
                            aria-selected={isCurrent}
                            aria-label={`Show offer ${index + 1} of ${offerCount}: ${offer.title}`}
                            onClick={() =>
                              goToSlide(index, index >= safeIndex ? 1 : -1)
                            }
                            className={`h-2 cursor-pointer rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-walnut focus-visible:ring-offset-2 ${
                              isCurrent
                                ? 'w-6 bg-deep-walnut'
                                : 'w-2 bg-charcoal/25 hover:bg-walnut'
                            }`}
                          />
                        )
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next offer"
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/18 bg-cream text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-walnut"
                    >
                      <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
