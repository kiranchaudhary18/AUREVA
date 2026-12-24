import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { getHotspotsForImage } from '../../data/furnitureHotspots'
import { ALL_PRODUCTS } from '../../data/products'
import { FurnitureDiscoveryCard } from './FurnitureDiscoveryCard'
import { FurnitureHotspot } from './FurnitureHotspot'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const PRODUCT_MAP = new Map(ALL_PRODUCTS.map((product) => [product.id, product]))

/**
 * Computes the rendered box of an `object-cover` image inside its container so
 * percentage coordinates defined on the natural image stay pinned to the exact
 * furniture piece across every aspect ratio, viewport width, and parallax move.
 */
function computeCoverBox(imgEl, containerEl, focalX = 0.5, focalY = 0.5) {
  if (!imgEl || !containerEl || !imgEl.naturalWidth || !imgEl.naturalHeight) {
    return null
  }
  const cw = containerEl.clientWidth
  const ch = containerEl.clientHeight
  if (!cw || !ch) return null

  const naturalRatio = imgEl.naturalWidth / imgEl.naturalHeight
  const containerRatio = cw / ch

  let width
  let height
  if (containerRatio > naturalRatio) {
    width = cw
    height = cw / naturalRatio
  } else {
    height = ch
    width = ch * naturalRatio
  }

  const left = (cw - width) * focalX
  const top = (ch - height) * focalY

  return { left, top, width, height, cw, ch }
}

/**
 * Reusable interactive lifestyle image with percentage-based furniture hotspots.
 *
 * Modes:
 * - cardMode="overlay" (wide banners like Hero / Editorial Banner):
 *   desktop shows a clamped floating card beside the marker; mobile pins it inside the bottom edge.
 * - cardMode="compact" (3-column Category & Inspiration cards):
 *   renders a clean bottom-anchored card inside the image frame (zero clipping or overflow!).
 */
export function InteractiveFurnitureImage({
  imageId,
  image,
  alt,
  imageRef,
  hotspots: customHotspots,
  focalX = 0.5,
  focalY = 0.5,
  lazy = false,
  scrimStyle,
  showHint = false,
  cardMode = 'overlay',
  className = '',
  imgClassName = '',
  children,
}) {
  const wrapperRef = useRef(null)
  const localImgRef = useRef(null)
  const prefersReducedMotion = useReducedMotion()

  const hotspots = useMemo(
    () => customHotspots ?? (imageId ? getHotspotsForImage(imageId) : []),
    [customHotspots, imageId],
  )

  const [activeId, setActiveId] = useState(null)
  const [coverBox, setCoverBox] = useState(null)

  const activeHotspot = useMemo(
    () => hotspots.find((item) => item.id === activeId) || null,
    [hotspots, activeId],
  )

  const activeProduct = activeHotspot?.productId
    ? PRODUCT_MAP.get(activeHotspot.productId) || null
    : null

  const updateBox = useCallback(() => {
    const imgEl = localImgRef.current
    const containerEl = wrapperRef.current
    const next = computeCoverBox(imgEl, containerEl, focalX, focalY)
    if (next) setCoverBox(next)
  }, [focalX, focalY])

  useEffect(() => {
    if (localImgRef.current?.complete) {
      updateBox()
    }
    const containerEl = wrapperRef.current
    if (!containerEl || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateBox)
      return () => window.removeEventListener('resize', updateBox)
    }

    const observer = new ResizeObserver(updateBox)
    observer.observe(containerEl)
    return () => observer.disconnect()
  }, [updateBox])

  // Close active card on Escape or outside pointer event
  useEffect(() => {
    if (!activeId) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setActiveId(null)
    }

    const handlePointerDown = (event) => {
      if (wrapperRef.current && wrapperRef.current.contains(event.target)) {
        return
      }
      setActiveId(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('touchstart', handlePointerDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('touchstart', handlePointerDown)
    }
  }, [activeId])

  const handleSelectHotspot = useCallback((id) => {
    setActiveId((prev) => (prev === id ? null : id))
  }, [])

  const visibleHotspots = useMemo(() => {
    if (!coverBox || hotspots.length === 0) return hotspots
    return hotspots.filter((spot) => {
      const px = coverBox.left + (spot.x / 100) * coverBox.width
      const py = coverBox.top + (spot.y / 100) * coverBox.height
      return (
        px >= 18 &&
        px <= coverBox.cw - 18 &&
        py >= 18 &&
        py <= coverBox.ch - 18
      )
    })
  }, [hotspots, coverBox])

  const desktopCardStyle = useMemo(() => {
    if (cardMode !== 'overlay' || !activeHotspot || !coverBox) return null
    const cardWidth = 292
    const cardHeight = 166
    const margin = 16

    const markerX = coverBox.left + (activeHotspot.x / 100) * coverBox.width
    const markerY = coverBox.top + (activeHotspot.y / 100) * coverBox.height

    let left =
      markerX > coverBox.cw * 0.56
        ? markerX - cardWidth - 26
        : markerX + 26
    left = Math.max(margin, Math.min(left, coverBox.cw - cardWidth - margin))

    let top = markerY - cardHeight / 2
    top = Math.max(margin, Math.min(top, coverBox.ch - cardHeight - margin))

    return { left: `${left}px`, top: `${top}px` }
  }, [cardMode, activeHotspot, coverBox])

  const defaultScrim =
    'linear-gradient(180deg, rgba(41,37,31,0.03) 0%, rgba(41,37,31,0.16) 100%)'

  return (
    <div
      ref={wrapperRef}
      onClick={() => {
        if (activeId) setActiveId(null)
      }}
      className={`relative h-full w-full overflow-hidden ${className}`}
    >
      {/* Shared parallax layer so markers stay pinned with the furniture */}
      <div
        ref={imageRef}
        className="relative h-full w-full will-change-transform"
      >
        <img
          ref={localImgRef}
          src={image}
          alt={alt}
          loading={lazy ? 'lazy' : undefined}
          onLoad={updateBox}
          style={{ objectPosition: `${focalX * 100}% ${focalY * 100}%` }}
          className={`h-full w-full select-none object-cover ${imgClassName}`}
          draggable={false}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: scrimStyle || defaultScrim }}
        />

        {coverBox && visibleHotspots.length > 0 && (
          <div
            aria-label="Interactive furniture hotspots"
            style={{
              left: `${coverBox.left}px`,
              top: `${coverBox.top}px`,
              width: `${coverBox.width}px`,
              height: `${coverBox.height}px`,
            }}
            className="pointer-events-none absolute z-10"
          >
            {visibleHotspots.map((hotspot) => (
              <FurnitureHotspot
                key={hotspot.id}
                hotspot={hotspot}
                isActive={activeId === hotspot.id}
                onSelect={handleSelectHotspot}
                tooltipAlign={hotspot.y < 30 ? 'bottom' : 'top'}
              />
            ))}
          </div>
        )}
      </div>

      {/* Optional foreground overlay slot (e.g., CategoryCard title or Editorial copy) */}
      {children}

      {/* Optional subtle discovery hint */}
      {showHint && visibleHotspots.length > 0 && (
        <AnimatePresence>
          {!activeHotspot && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.35, delay: 0.8, ease: EDITORIAL_EASE }}
              className="pointer-events-none absolute bottom-4 left-4 z-20 hidden border border-cream/35 bg-charcoal/58 px-3.5 py-1.5 font-sans text-[10px] uppercase tracking-[0.2em] text-cream/92 sm:block"
            >
              Tap markers to explore pieces
            </motion.p>
          )}
        </AnimatePresence>
      )}

      {/* Compact / mobile bottom-anchored discovery card (never overflows card frame) */}
      <AnimatePresence mode="wait">
        {activeHotspot && (
          <motion.div
            key={activeHotspot.id}
            onClick={(event) => event.stopPropagation()}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.97 }
            }
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            role="dialog"
            aria-label={`${activeHotspot.name} details`}
            className={`absolute inset-x-3 bottom-3 z-40 border border-charcoal/14 bg-cream/97 p-3.5 shadow-[0_18px_44px_rgba(41,37,31,0.28)] ${
              cardMode === 'overlay' ? 'sm:hidden' : ''
            }`}
          >
            <FurnitureDiscoveryCard
              hotspot={activeHotspot}
              product={activeProduct}
              onClose={() => setActiveId(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop clamped floating card for wide overlay images */}
      {cardMode === 'overlay' && (
        <AnimatePresence mode="wait">
          {activeHotspot && desktopCardStyle && (
            <motion.div
              key={activeHotspot.id}
              onClick={(event) => event.stopPropagation()}
              style={desktopCardStyle}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 10, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 8, scale: 0.97 }
              }
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              role="dialog"
              aria-label={`${activeHotspot.name} details`}
              className="absolute z-40 hidden w-[292px] border border-charcoal/14 bg-cream/97 p-4 shadow-[0_18px_44px_rgba(41,37,31,0.28)] sm:block"
            >
              <FurnitureDiscoveryCard
                hotspot={activeHotspot}
                product={activeProduct}
                onClose={() => setActiveId(null)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  )
}
