import { motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Home } from 'lucide-react'
import { ANIMATION_DURATIONS, EDITORIAL_EASE } from '../constants/animationConfig'
import { ROOM_CAMERA_CONFIG, ROOM_NAV_ORDER } from '../constants/roomCameraConfig'

/**
 * Compact, touch-friendly floating room navigation dock styled in AUREVA's
 * luxury minimal palette. Allows switching smoothly between Overview and all 4 rooms.
 */
export function ExploreHomeRoomNav({
  navigationMode = 'overview',
  selectedRoomId = null,
  onSelectRoom,
  onGoOverview,
  onPrevRoom,
  onNextRoom,
}) {
  const prefersReducedMotion = useReducedMotion()
  const isInsideRoom = Boolean(selectedRoomId)
  const currentRoomLabel = selectedRoomId
    ? ROOM_CAMERA_CONFIG[selectedRoomId]?.label
    : 'House Overview'

  return (
    <motion.nav
      aria-label="Room navigation"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: ANIMATION_DURATIONS.overlayDelay, ease: EDITORIAL_EASE }}
      className="pointer-events-auto flex w-full max-w-[92vw] flex-col items-center gap-2 sm:w-auto"
    >
      {/* Active Room Bar + House Overview Return */}
      {isInsideRoom && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onGoOverview}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-charcoal/20 bg-cream/92 px-3.5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal backdrop-blur-sm transition-colors hover:border-charcoal hover:bg-cream"
          >
            <Home className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Back to House</span>
          </button>

          <div className="inline-flex h-9 items-center gap-2 border border-walnut/40 bg-beige/90 px-3.5 backdrop-blur-sm">
            <span className="font-sans text-[9.5px] uppercase tracking-[0.18em] text-deep-walnut/75">
              Room:
            </span>
            <span className="font-serif text-[1.05rem] font-normal text-charcoal">
              {currentRoomLabel}
            </span>
            {navigationMode === 'transitioning' && (
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-deep-walnut" />
            )}
          </div>
        </div>
      )}

      {/* Room Switcher Dock */}
      <div className="flex max-w-full items-center gap-1 overflow-x-auto border border-charcoal/14 bg-cream/92 p-1.5 shadow-[0_10px_28px_rgba(41,37,31,0.08)] backdrop-blur-sm">
        <button
          type="button"
          onClick={onPrevRoom}
          aria-label="Previous room"
          className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-transparent text-charcoal transition-colors hover:border-charcoal/18 hover:bg-beige/45"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
        </button>

        {ROOM_NAV_ORDER.map((roomId) => {
          const cfg = ROOM_CAMERA_CONFIG[roomId]
          const active = selectedRoomId === roomId
          return (
            <motion.button
              key={roomId}
              type="button"
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              onClick={() => onSelectRoom?.(roomId)}
              aria-pressed={active}
              className={`relative shrink-0 cursor-pointer px-3.5 py-2 font-sans text-[10px] font-medium uppercase tracking-[0.16em] transition-colors sm:px-4 ${
                active ? 'text-cream' : 'text-charcoal/80 hover:text-charcoal'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="active-room-pill"
                  transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                  className="absolute inset-0 bg-deep-walnut"
                />
              )}
              <span className="relative z-10">{cfg.shortLabel}</span>
            </motion.button>
          )
        })}

        <button
          type="button"
          onClick={onNextRoom}
          aria-label="Next room"
          className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-transparent text-charcoal transition-colors hover:border-charcoal/18 hover:bg-beige/45"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>
    </motion.nav>
  )
}
