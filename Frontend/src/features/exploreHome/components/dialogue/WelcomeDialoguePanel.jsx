import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Compass,
  DoorOpen,
  FastForward,
  RotateCcw,
} from 'lucide-react'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import {
  WELCOME_DIALOGUE,
  WELCOME_SPEAKER,
  WELCOME_STATES,
} from '../../constants/welcomeFlow'

/**
 * Luxury editorial dialogue subtitle & response panel (Step 7).
 * Styled to feel like a private luxury residence welcome — never a generic chatbot.
 */
export function WelcomeDialoguePanel({
  welcomeState = WELCOME_STATES.IDLE,
  onEnterInside,
  onLookAround,
  onSkipIntro,
  onReplayGreeting,
  onReturnToExterior,
  onStartExploring,
}) {
  const prefersReducedMotion = useReducedMotion()

  if (
    welcomeState === WELCOME_STATES.IDLE ||
    welcomeState === WELCOME_STATES.COMPLETED
  ) {
    return null
  }

  let subtitle = WELCOME_DIALOGUE.greeting.text
  if (welcomeState === WELCOME_STATES.LOOKING_AROUND) {
    subtitle = WELCOME_DIALOGUE.lookingAround.text
  } else if (
    welcomeState === WELCOME_STATES.USER_CHOICE_ACK ||
    welcomeState === WELCOME_STATES.REPRESENTATIVE_WALKING
  ) {
    subtitle = WELCOME_DIALOGUE.acknowledgeEnter.text
  } else if (welcomeState === WELCOME_STATES.LIVING_ROOM_ARRIVAL) {
    subtitle = WELCOME_DIALOGUE.livingRoomArrival.text
  }

  const showInvitationChoices = welcomeState === WELCOME_STATES.INVITATION
  const showLookingAroundActions = welcomeState === WELCOME_STATES.LOOKING_AROUND
  const showArrivalActions = welcomeState === WELCOME_STATES.LIVING_ROOM_ARRIVAL
  const showSkip =
    welcomeState === WELCOME_STATES.REPRESENTATIVE_GREETING ||
    welcomeState === WELCOME_STATES.INVITATION ||
    welcomeState === WELCOME_STATES.USER_CHOICE_ACK ||
    welcomeState === WELCOME_STATES.REPRESENTATIVE_WALKING

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={welcomeState}
        role="region"
        aria-label="AUREVA Home Consultant welcome message"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
        transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
        className="pointer-events-auto mx-auto w-full max-w-2xl border border-charcoal/16 bg-cream/95 px-5 py-4 shadow-[0_20px_54px_rgba(41,37,31,0.18)] backdrop-blur-md sm:px-7 sm:py-5"
      >
        {/* Speaker Row + Quick Replay/Skip Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal/10 pb-2.5">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-deep-walnut"
            />
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-deep-walnut">
              {WELCOME_SPEAKER.name}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {(welcomeState === WELCOME_STATES.INVITATION ||
              welcomeState === WELCOME_STATES.LOOKING_AROUND ||
              welcomeState === WELCOME_STATES.LIVING_ROOM_ARRIVAL) &&
              onReplayGreeting && (
                <button
                  type="button"
                  onClick={onReplayGreeting}
                  className="inline-flex cursor-pointer items-center gap-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-charcoal/65 transition-colors hover:text-deep-walnut"
                >
                  <RotateCcw className="h-3 w-3" strokeWidth={1.6} />
                  <span>Replay</span>
                </button>
              )}

            {showSkip && onSkipIntro && (
              <button
                type="button"
                onClick={onSkipIntro}
                className="inline-flex cursor-pointer items-center gap-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-charcoal/65 transition-colors hover:text-deep-walnut"
              >
                <FastForward className="h-3 w-3" strokeWidth={1.6} />
                <span>Skip Intro</span>
              </button>
            )}
          </div>
        </div>

        {/* Spoken Editorial Subtitle */}
        <p className="mt-3 font-serif text-[1.22rem] font-normal leading-snug text-charcoal sm:text-[1.42rem]">
          &ldquo;{subtitle}&rdquo;
        </p>

        {/* Invitation Choice Buttons */}
        {showInvitationChoices && (
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={onEnterInside}
              className="group inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 bg-charcoal px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-deep-walnut focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut"
            >
              <DoorOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Yes, let&rsquo;s go inside.</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={1.5}
              />
            </button>

            <button
              type="button"
              onClick={onLookAround}
              className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 border border-charcoal/22 bg-white px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-deep-walnut hover:bg-beige/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut"
            >
              <Compass className="h-3.5 w-3.5 text-walnut" strokeWidth={1.5} />
              <span>I&rsquo;d like to look around first.</span>
            </button>
          </div>
        )}

        {/* Continue Inside when visitor chose to look around */}
        {showLookingAroundActions && (
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onEnterInside}
              className="group inline-flex h-10 cursor-pointer items-center gap-2 bg-charcoal px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-deep-walnut"
            >
              <DoorOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Continue Inside</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={1.5}
              />
            </button>
          </div>
        )}

        {/* Living Room Arrival Controls */}
        {showArrivalActions && (
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            {onStartExploring && (
              <button
                type="button"
                onClick={onStartExploring}
                className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 bg-charcoal px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-deep-walnut"
              >
                <span>Start Exploring Living Room</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            )}
            {onReturnToExterior && (
              <button
                type="button"
                onClick={onReturnToExterior}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 border border-charcoal/22 bg-white px-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-deep-walnut hover:bg-beige/45"
              >
                <span>Return to Exterior</span>
              </button>
            )}
          </div>
        )}
      </motion.section>
    </AnimatePresence>
  )
}
