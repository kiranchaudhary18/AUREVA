import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Coffee, Users } from 'lucide-react'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import {
  DEFAULT_FAMILY_DIALOGUE,
  REFRESHMENT_OPTIONS,
} from '../../constants/familyConfig'

/**
 * Warm, optional, non-blocking hospitality card shown inside the Living Room (Step 8).
 * Lets visitors choose Chai / Coffee / Water / No thanks while continuing to explore freely.
 */
export function FamilyWelcomePanel({
  selectedRefreshment = null,
  showFamily = true,
  onSelectRefreshment,
  onToggleFamily,
  onStartConsultation,
  onContinueExploring,
  onReturnToExterior,
}) {
  const prefersReducedMotion = useReducedMotion()
  const dialogue = DEFAULT_FAMILY_DIALOGUE

  return (
    <motion.section
      role="region"
      aria-label="Living room family hospitality"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
      className="pointer-events-auto mx-auto w-full max-w-2xl border border-charcoal/16 bg-cream/95 px-5 py-4 shadow-[0_20px_54px_rgba(41,37,31,0.18)] backdrop-blur-md sm:px-7 sm:py-5"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal/10 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-deep-walnut" aria-hidden="true" />
          <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-deep-walnut">
            {selectedRefreshment
              ? selectedRefreshment.speaker
              : 'Living Room Welcome'}
          </span>
        </div>

        {onToggleFamily && (
          <button
            type="button"
            onClick={onToggleFamily}
            aria-pressed={showFamily}
            className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-charcoal/65 transition-colors hover:text-deep-walnut"
          >
            <Users className="h-3 w-3" strokeWidth={1.5} />
            <span>{showFamily ? 'Hide Family' : 'Show Family'}</span>
          </button>
        )}
      </div>

      {/* Natural Scripted Exchange */}
      <AnimatePresence mode="wait">
        {selectedRefreshment ? (
          <motion.p
            key={selectedRefreshment.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
            className="mt-3 font-serif text-[1.2rem] font-normal leading-snug text-charcoal sm:text-[1.35rem]"
          >
            &ldquo;{selectedRefreshment.text}&rdquo;
          </motion.p>
        ) : (
          <motion.div
            key="family-intro"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.24 }}
            className="mt-3 space-y-1.5"
          >
            <p className="font-serif text-[1.15rem] font-normal leading-snug text-charcoal sm:text-[1.3rem]">
              &ldquo;{dialogue.repLivingIntro}&rdquo;
            </p>
            <p className="font-sans text-[12.5px] text-charcoal/74">
              <strong className="font-medium text-deep-walnut">Consultant:</strong>{' '}
              {dialogue.repOfferLine}
            </p>
            {showFamily && (
              <p className="font-sans text-[12.5px] text-charcoal/74">
                <strong className="font-medium text-walnut">Family Host:</strong>{' '}
                {dialogue.hostAcknowledge}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tea / Coffee / Water / No Thanks Choice Chips (never blocks tour!) */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.18em] text-charcoal/60">
          <Coffee className="h-3 w-3 text-walnut" strokeWidth={1.5} />
          <span>Offer:</span>
        </span>
        {REFRESHMENT_OPTIONS.map((opt) => {
          const active = selectedRefreshment?.id === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectRefreshment?.(opt.id)}
              className={`cursor-pointer border px-3.5 py-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.15em] transition-colors ${
                active
                  ? 'border-deep-walnut bg-deep-walnut text-cream'
                  : 'border-charcoal/20 bg-white text-charcoal hover:border-deep-walnut hover:bg-beige/45'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      {/* Continue Freely / Start Consultation & Return Actions */}
      <div className="mt-4 flex flex-col gap-2.5 border-t border-charcoal/10 pt-3.5 sm:flex-row">
        {onStartConsultation && (
          <button
            type="button"
            onClick={onStartConsultation}
            className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 bg-charcoal px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-deep-walnut"
          >
            <span>Start Consultation</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        )}
        {onContinueExploring && (
          <button
            type="button"
            onClick={onContinueExploring}
            className={`inline-flex h-10 cursor-pointer items-center justify-center gap-2 px-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] transition-colors ${
              onStartConsultation
                ? 'border border-charcoal/20 bg-white text-charcoal hover:border-deep-walnut hover:bg-beige/45'
                : 'flex-1 bg-charcoal text-cream hover:bg-deep-walnut'
            }`}
          >
            <span>Explore &amp; Shop</span>
          </button>
        )}
        {onReturnToExterior && (
          <button
            type="button"
            onClick={onReturnToExterior}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 border border-charcoal/20 bg-white px-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-deep-walnut hover:bg-beige/45"
          >
            <span>Exterior</span>
          </button>
        )}
      </div>
    </motion.section>
  )
}
