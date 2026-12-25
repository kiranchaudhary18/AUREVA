import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Flag,
  Home,
  MapPin,
  SkipForward,
  X,
} from 'lucide-react'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import { WELCOME_SPEAKER } from '../../constants/welcomeFlow'

const ROOM_SWATCH = {
  living: '#DFCEB8',
  lounge: '#E6D9C7',
  bedroom: '#EDE5D7',
  'master-bedroom': '#E8DCCB',
  'guest-bedroom': '#EFEAE0',
  dining: '#D8C5AE',
  workspace: '#C9B396',
  kitchen: '#D5C3AD',
  bathroom: '#CBCFC9',
}

/**
 * Premium Room-by-Room Guided Tour panel (Step 11).
 * Shows ONLY rooms present in the selected home layout, tracks visited/skipped/remaining,
 * presents unique room dialogues & interaction-zone previews, and never blocks exploration.
 */
export function RoomTourPanel({ tour }) {
  const prefersReducedMotion = useReducedMotion()
  if (!tour?.isActive) return null

  const {
    stops,
    activeStop,
    currentIndex,
    visitedIds,
    skippedIds,
    remainingCount,
    isSummaryView,
    nextRoom,
    previousRoom,
    skipRoom,
    goToStop,
    returnToLivingRoom,
    endTour,
    collapseTour,
  } = tour

  const visitedStops = stops.filter((s) => visitedIds.includes(s.stopId))

  return (
    <motion.section
      role="region"
      aria-label="AUREVA Guided Home Tour"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
      transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
      className="pointer-events-auto mx-auto w-full max-w-4xl overflow-hidden border border-charcoal/16 bg-cream/96 shadow-[0_24px_60px_rgba(41,37,31,0.2)] backdrop-blur-md"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal/10 px-5 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Compass className="h-4 w-4 text-walnut" strokeWidth={1.5} />
          <div>
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-deep-walnut">
              Guided Home Tour &bull;{' '}
              {isSummaryView
                ? 'Tour Summary'
                : `${currentIndex + 1} of ${stops.length}`}
            </p>
            <p className="font-sans text-[10px] tracking-[0.06em] text-charcoal/60">
              {visitedIds.length} explored &bull; {remainingCount} remaining
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isSummaryView && (
            <button
              type="button"
              onClick={endTour}
              className="inline-flex h-8 cursor-pointer items-center gap-1 border border-charcoal/18 bg-white px-3 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-charcoal/80 transition-colors hover:border-deep-walnut hover:text-deep-walnut"
            >
              <Flag className="h-3 w-3" strokeWidth={1.5} />
              <span>End Tour</span>
            </button>
          )}
          <button
            type="button"
            onClick={collapseTour}
            aria-label="Explore this room freely"
            title="Close tour bar"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal hover:border-charcoal"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Horizontal Room Strip (Available / Completed / Skipped / Current) */}
      <div className="flex gap-1.5 overflow-x-auto border-b border-charcoal/10 bg-white/55 px-5 py-2.5 sm:px-6">
        {stops.map((stop) => {
          const isCurrent = !isSummaryView && activeStop?.stopId === stop.stopId
          const isVisited = visitedIds.includes(stop.stopId)
          const isSkipped = skippedIds.includes(stop.stopId)
          return (
            <button
              key={stop.stopId}
              type="button"
              onClick={() => goToStop(stop.stopId)}
              aria-current={isCurrent ? 'step' : undefined}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 border px-2.5 py-1.5 font-sans text-[10px] font-medium tracking-[0.06em] transition-colors ${
                isCurrent
                  ? 'border-deep-walnut bg-deep-walnut text-cream'
                  : isVisited
                    ? 'border-walnut/45 bg-beige/55 text-deep-walnut'
                    : isSkipped
                      ? 'border-charcoal/12 bg-cream text-charcoal/50'
                      : 'border-charcoal/16 bg-white text-charcoal/80 hover:border-walnut'
              }`}
            >
              <span
                className="h-3 w-3 shrink-0 rounded-[2px] border border-charcoal/20"
                style={{
                  backgroundColor: ROOM_SWATCH[stop.category] || '#E4D5C2',
                }}
              />
              <span>{stop.displayName}</span>
              {isVisited && !isCurrent && (
                <Check className="h-3 w-3 shrink-0" strokeWidth={2.2} />
              )}
            </button>
          )
        })}
      </div>

      {/* Main Content */}
      <div className="max-h-[38dvh] overflow-y-auto px-5 py-4 sm:px-6">
        <AnimatePresence mode="wait">
          {isSummaryView ? (
            <motion.div
              key="tour-summary"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24 }}
            >
              <p className="font-serif text-[1.35rem] font-normal text-charcoal">
                Tour Complete &mdash; Revisit Any Space
              </p>
              <p className="mt-1 font-sans text-[12.5px] text-charcoal/70">
                You explored {visitedStops.length} of {stops.length} spaces in your selected layout. Select any room above to revisit or continue shopping freely.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={returnToLivingRoom}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-charcoal/20 bg-white px-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal hover:border-deep-walnut"
                >
                  <Home className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Return to Living Room</span>
                </button>
                <button
                  type="button"
                  onClick={collapseTour}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 bg-charcoal px-5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-cream hover:bg-deep-walnut"
                >
                  <span>Explore Freely &amp; Shop</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </motion.div>
          ) : activeStop ? (
            <motion.div
              key={activeStop.stopId}
              initial={prefersReducedMotion ? false : { opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, x: -8 }}
              transition={{ duration: 0.24 }}
              className="space-y-2.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-[1.4rem] font-normal text-charcoal sm:text-[1.6rem]">
                  {activeStop.displayName}
                </h2>
                <span className="border border-charcoal/14 bg-white px-2 py-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.16em] text-charcoal/65">
                  {activeStop.hasDedicated3DRoom
                    ? '3D Room Preview'
                    : 'Layout Zone Preview'}
                </span>
                {activeStop.isPrioritized && (
                  <span className="border border-deep-walnut/35 bg-beige/65 px-2 py-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.16em] text-deep-walnut">
                    Matched Preference
                  </span>
                )}
              </div>

              <p className="font-sans text-[13px] leading-relaxed text-charcoal/85">
                <strong className="font-medium text-deep-walnut">
                  {WELCOME_SPEAKER.name}:
                </strong>{' '}
                &ldquo;{activeStop.intro}&rdquo;
              </p>

              {activeStop.optionalQuestion && (
                <p className="font-serif text-[1.02rem] italic text-charcoal/75">
                  {activeStop.optionalQuestion}
                </p>
              )}

              {activeStop.preferenceNotes?.length > 0 && (
                <ul className="space-y-1 font-sans text-[11.5px] text-walnut">
                  {activeStop.preferenceNotes.map((note, idx) => (
                    <li key={idx}>&bull; {note}</li>
                  ))}
                </ul>
              )}

              {/* Configurable Room Interaction Points (prepared for future selection/replacement) */}
              {activeStop.interactionPoints?.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="mr-1 inline-flex items-center gap-1 font-sans text-[9px] font-semibold uppercase tracking-[0.16em] text-charcoal/55">
                    <MapPin className="h-3 w-3 text-walnut" strokeWidth={1.5} />
                    <span>Design Zones:</span>
                  </span>
                  {activeStop.interactionPoints.map((zone) => (
                    <span
                      key={zone}
                      className="border border-charcoal/14 bg-white/90 px-2 py-0.5 font-sans text-[10px] text-charcoal/75"
                    >
                      {zone}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Footer Tour Controls */}
      {!isSummaryView && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-charcoal/10 bg-cream px-5 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={currentIndex <= 0}
              onClick={previousRoom}
              className="inline-flex h-9 cursor-pointer items-center gap-1 border border-charcoal/20 bg-white px-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal disabled:opacity-40"
            >
              <ArrowLeft className="h-3 w-3" strokeWidth={1.5} />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={skipRoom}
              className="inline-flex h-9 cursor-pointer items-center gap-1 px-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal/65 hover:text-deep-walnut"
            >
              <SkipForward className="h-3 w-3" strokeWidth={1.5} />
              <span>Skip Room</span>
            </button>

            <button
              type="button"
              onClick={returnToLivingRoom}
              className="hidden h-9 cursor-pointer items-center gap-1 px-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal/65 hover:text-deep-walnut sm:inline-flex"
            >
              <Home className="h-3 w-3" strokeWidth={1.5} />
              <span>Living Room</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={collapseTour}
              className="inline-flex h-9 cursor-pointer items-center border border-charcoal/20 bg-white px-3.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal hover:border-deep-walnut"
            >
              Explore This Room
            </button>

            <button
              type="button"
              onClick={nextRoom}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 bg-charcoal px-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-cream hover:bg-deep-walnut"
            >
              <span>{currentIndex >= stops.length - 1 ? 'Finish Tour' : 'Next Room'}</span>
              <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}
    </motion.section>
  )
}
