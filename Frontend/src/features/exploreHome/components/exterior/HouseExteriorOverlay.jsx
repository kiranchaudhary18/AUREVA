import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  Bell,
  Compass,
  DoorOpen,
  Eye,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import { ENTRANCE_STATES } from '../../constants/entranceFlow'
import { WELCOME_STATES } from '../../constants/welcomeFlow'
import { WelcomeDialoguePanel } from '../dialogue/WelcomeDialoguePanel'

function getEntranceStatusCopy(entranceState) {
  switch (entranceState) {
    case ENTRANCE_STATES.ENTRANCE_APPROACH:
      return { text: 'Approaching the main entrance...', pulsing: false }
    case ENTRANCE_STATES.WAITING_AT_DOOR:
      return { text: 'Tap the doorbell beside the front door to ring.', pulsing: false }
    case ENTRANCE_STATES.DOORBELL_PRESSED:
      return { text: 'Someone is coming to the door...', pulsing: true }
    case ENTRANCE_STATES.DOOR_OPENING:
      return { text: 'Opening the front door...', pulsing: true }
    case ENTRANCE_STATES.DOOR_OPEN:
    case ENTRANCE_STATES.READY_FOR_WELCOME:
      return { text: 'Your AUREVA consultant is ready to welcome you.', pulsing: false }
    default:
      return {
        text: 'Explore your home exterior • Drag to rotate, scroll to zoom',
        pulsing: false,
      }
  }
}

/**
 * Minimal luxury overlay for the 3D House Exterior & Interactive Entrance (Steps 4–5).
 * Includes mute/unmute toggle, Ring Doorbell action (for mobile & keyboard users),
 * clear waiting/door status messages, and Back navigation.
 */
export function HouseExteriorOverlay({
  config,
  entranceState = ENTRANCE_STATES.EXTERIOR_OVERVIEW,
  welcomeState = WELCOME_STATES.IDLE,
  isMuted = false,
  onToggleMute,
  onGoToEntrance,
  onGoToOverview,
  onRingDoorbell,
  onEnterInside,
  onLookAround,
  onSkipIntro,
  onReplayGreeting,
  onBackToHomeConfig,
}) {
  const prefersReducedMotion = useReducedMotion()
  const isOverview = entranceState === ENTRANCE_STATES.EXTERIOR_OVERVIEW
  const isBusy =
    entranceState === ENTRANCE_STATES.ENTRANCE_APPROACH ||
    entranceState === ENTRANCE_STATES.DOORBELL_PRESSED ||
    entranceState === ENTRANCE_STATES.DOOR_OPENING
  const canRingBell = entranceState === ENTRANCE_STATES.WAITING_AT_DOOR
  const showWelcomeDialogue = welcomeState !== WELCOME_STATES.IDLE
  const status = getEntranceStatusCopy(entranceState)

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-3">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
          className="pointer-events-auto max-w-[64vw] border border-charcoal/14 bg-cream/90 px-4 py-3 backdrop-blur-sm sm:max-w-md sm:px-5 sm:py-3.5"
        >
          <p className="font-serif text-[0.95rem] tracking-[0.26em] text-charcoal sm:text-[1.08rem]">
            AUREVA
          </p>
          <h1 className="mt-0.5 font-serif text-[1.2rem] font-normal leading-tight text-charcoal sm:text-[1.5rem]">
            {config.layout?.title || config.buildingLabel} &mdash;{' '}
            <span className="text-deep-walnut">{config.architectureStyle}</span>
          </h1>
          <p className="mt-1 hidden font-sans text-[12px] leading-relaxed text-charcoal/72 sm:block">
            {config.welcomeMessage}
          </p>
        </motion.div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          {/* Audio Mute / Unmute Toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute entrance audio' : 'Mute entrance audio'}
            aria-pressed={isMuted}
            title={isMuted ? 'Unmute sound' : 'Mute sound'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-charcoal/20 bg-cream/92 text-charcoal backdrop-blur-sm transition-colors hover:border-deep-walnut hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4 opacity-70" strokeWidth={1.5} />
            ) : (
              <Volume2 className="h-4 w-4 text-deep-walnut" strokeWidth={1.5} />
            )}
          </button>

          <button
            type="button"
            onClick={onBackToHomeConfig}
            className="group inline-flex h-10 cursor-pointer items-center gap-2 border border-charcoal/20 bg-cream/92 px-3.5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal backdrop-blur-sm transition-colors hover:border-deep-walnut hover:bg-white hover:text-deep-walnut focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut sm:px-4"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
              strokeWidth={1.5}
            />
            <span className="hidden sm:inline">Back to Home Selection</span>
            <span className="sm:hidden">Back</span>
          </button>
        </div>
      </div>

      {/* Bottom Controls Dock & Live Status / Welcome Dialogue Panel */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.12, ease: EDITORIAL_EASE }}
        className="flex flex-col items-center gap-2.5"
      >
        {showWelcomeDialogue ? (
          <WelcomeDialoguePanel
            welcomeState={welcomeState}
            onEnterInside={onEnterInside}
            onLookAround={onLookAround}
            onSkipIntro={onSkipIntro}
            onReplayGreeting={onReplayGreeting}
          />
        ) : (
          <>
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 border border-charcoal/14 bg-cream/92 p-1.5 shadow-[0_12px_30px_rgba(41,37,31,0.1)] backdrop-blur-sm">
              {isOverview ? (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={onGoToEntrance}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 bg-charcoal px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut disabled:opacity-60"
                >
                  <DoorOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Go to Main Entrance</span>
                </button>
              ) : (
                <>
                  {canRingBell && (
                    <button
                      type="button"
                      onClick={onRingDoorbell}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 bg-deep-walnut px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut"
                    >
                      <Bell className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Ring Doorbell</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={onGoToOverview}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 border border-charcoal/20 bg-white px-4 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal hover:bg-beige/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut disabled:opacity-50"
                  >
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Back to House Overview</span>
                  </button>
                </>
              )}
            </div>

            {/* Live Status Pill */}
            <AnimatePresence mode="wait">
              <motion.div
                key={entranceState}
                role="status"
                aria-live="polite"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.24 }}
                className="inline-flex items-center gap-2 border border-charcoal/12 bg-cream/86 px-4 py-1.5 backdrop-blur-sm"
              >
                {status.pulsing ? (
                  <span className="h-2 w-2 animate-pulse rounded-full bg-deep-walnut" />
                ) : (
                  <Compass className="h-3.5 w-3.5 text-walnut" strokeWidth={1.5} />
                )}
                <p className="font-sans text-[10.5px] font-medium tracking-[0.06em] text-charcoal/82">
                  {status.text}
                </p>
              </motion.div>
            </AnimatePresence>
          </>
        )}

        {/* Quick Overview Return always available while looking around exterior */}
        {welcomeState === WELCOME_STATES.LOOKING_AROUND && (
          <button
            type="button"
            onClick={onGoToOverview}
            className="pointer-events-auto inline-flex h-8 cursor-pointer items-center gap-1.5 border border-charcoal/18 bg-cream/90 px-3.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-charcoal hover:border-deep-walnut"
          >
            <Eye className="h-3 w-3" strokeWidth={1.5} />
            <span>Back to House Overview</span>
          </button>
        )}
      </motion.div>
    </div>
  )
}
