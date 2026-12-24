import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Plus } from 'lucide-react'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function FurnitureHotspot({
  hotspot,
  isActive,
  onSelect,
  tooltipAlign = 'top',
}) {
  const [isHovered, setIsHovered] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  const showTooltip = isHovered && !isActive

  const handleClick = (event) => {
    event.preventDefault()
    event.stopPropagation()
    onSelect(hotspot.id)
  }

  // Flip tooltip horizontally if marker is near right/left edge of the visible frame
  const tooltipHorizontal =
    hotspot.x > 72
      ? 'right-0'
      : hotspot.x < 28
        ? 'left-0'
        : 'left-1/2 -translate-x-1/2'

  const tooltipVertical =
    tooltipAlign === 'bottom' ? 'top-full mt-3' : 'bottom-full mb-3'

  return (
    <div
      style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
      className="pointer-events-auto absolute z-20 -translate-x-1/2 -translate-y-1/2"
    >
      {/* Subtle hover tooltip (desktop) */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className={`pointer-events-none absolute hidden w-48 border border-charcoal/14 bg-cream/95 px-3.5 py-2.5 text-left shadow-[0_12px_28px_rgba(41,37,31,0.16)] sm:block ${tooltipHorizontal} ${tooltipVertical}`}
          >
            <p className="font-serif text-[1rem] leading-tight text-charcoal">
              {hotspot.name}
            </p>
            <p className="mt-1 font-sans text-[11.5px] leading-snug text-charcoal/70">
              {hotspot.tagline}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clickable hotspot button with comfortable 44px tap area */}
      <button
        type="button"
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
        aria-label={`${isActive ? 'Close' : 'Explore'} ${hotspot.name}`}
        aria-expanded={isActive}
        className="group relative flex h-11 w-11 cursor-pointer items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-cream focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal/50"
      >
        {/* Subtle pulsing halo */}
        {!prefersReducedMotion && !isActive && (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.85], opacity: [0.55, 0] }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: 'easeOut',
            }}
            className="absolute h-7 w-7 rounded-full border border-cream/85 bg-walnut/30"
          />
        )}

        {/* Inner marker disc */}
        <motion.span
          animate={{ scale: isActive ? 1.08 : isHovered ? 1.08 : 1 }}
          transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
          className={`relative flex h-7 w-7 items-center justify-center rounded-full border shadow-[0_6px_18px_rgba(41,37,31,0.3)] transition-colors duration-250 ${
            isActive
              ? 'border-cream bg-deep-walnut text-cream'
              : 'border-cream/90 bg-cream/95 text-deep-walnut group-hover:bg-walnut group-hover:text-cream'
          }`}
        >
          <motion.span
            animate={{ rotate: isActive ? 45 : 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="flex items-center justify-center"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          </motion.span>
        </motion.span>
      </button>
    </div>
  )
}
