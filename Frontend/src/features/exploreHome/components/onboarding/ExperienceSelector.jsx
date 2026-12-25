import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import {
  canContinueExperience,
  EXPERIENCE_IDS,
  EXPERIENCE_OPTIONS,
  getExperienceById,
  validateCustomSpaceName,
} from '../../constants/experienceConfig'
import {
  EXPERIENCE_IMAGE_MAP,
  ROOM_COLLAGE_IMAGES,
} from '../../constants/experienceImages'

function ExperienceVisual({ option }) {
  if (option.isCollage) {
    return (
      <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-[2px] bg-cream/90">
        {ROOM_COLLAGE_IMAGES.map((tile) => (
          <div key={tile.label} className="relative overflow-hidden bg-beige/40">
            <img
              src={tile.src}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/45 via-transparent to-transparent"
            />
            <span className="pointer-events-none absolute bottom-2 left-2.5 font-sans text-[9px] font-medium uppercase tracking-[0.18em] text-cream/95">
              {tile.label}
            </span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <img
      src={EXPERIENCE_IMAGE_MAP[option.imageKey]}
      alt={option.imageAlt}
      loading="eager"
      decoding="async"
      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
    />
  )
}

/**
 * Full-page luxury editorial Experience Selection screen (Virtual Home Visit — Step 2).
 * Presents six selectable furnishing options, validates custom space names for
 * "Other Space", and requires explicit Continue before advancing.
 */
export function ExperienceSelector({
  selectedExperience = null,
  customSpaceName = '',
  isTransitioning = false,
  onChooseExperience,
  onChangeCustomSpaceName,
  onContinue,
}) {
  const prefersReducedMotion = useReducedMotion()
  const activeOption = getExperienceById(selectedExperience)
  const isOtherSelected = selectedExperience === EXPERIENCE_IDS.OTHER_SPACE
  const nameCheck = validateCustomSpaceName(customSpaceName)
  const readyToContinue = canContinueExperience(selectedExperience, customSpaceName)

  const summaryLabel = !activeOption
    ? 'Click any option to continue — or choose Other Space to name yours'
    : isOtherSelected
      ? nameCheck.valid
        ? `Selected: Other Space — ${nameCheck.value}`
        : 'Enter your space name above, then click Continue'
      : `Selected: ${activeOption.title}`

  return (
    <main
      aria-labelledby="aureva-experience-heading"
      className="flex min-h-[100dvh] w-full flex-col overflow-x-hidden bg-cream text-charcoal"
    >
      {/* Minimal Top Bar */}
      <header className="border-b border-charcoal/10 bg-cream/95">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12 lg:py-5">
          <Link
            to="/"
            className="group inline-flex items-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal/80 transition-colors hover:text-deep-walnut focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-walnut"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
              strokeWidth={1.5}
            />
            <span className="hidden sm:inline">Back to Home</span>
            <span className="sm:hidden">Home</span>
          </Link>

          <Link
            to="/"
            className="text-center font-serif text-[1rem] tracking-[0.26em] text-charcoal sm:text-[1.15rem]"
          >
            AUREVA
          </Link>

          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-walnut">
            Step 1 of 3
          </span>
        </div>
      </header>

      {/* Editorial Hero Header & Six Cards */}
      <section className="mx-auto w-full max-w-7xl flex-1 px-5 pb-14 pt-11 sm:px-8 sm:pb-16 sm:pt-14 lg:px-12 lg:pt-16">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.28em] text-walnut">
            AUREVA Virtual Home Visit
          </p>

          <h1
            id="aureva-experience-heading"
            className="mt-3.5 font-serif text-[2.3rem] font-normal leading-[1.08] tracking-[-0.01em] text-charcoal sm:text-[3.15rem] lg:text-[3.75rem]"
          >
            What would you like to furnish?
          </h1>

          <p className="mx-auto mt-4 max-w-2xl font-sans text-[14px] leading-relaxed text-charcoal/74 sm:text-[15.5px]">
            Every beautiful home begins with the right choices. Tell us what
            you&apos;d like to design, and our AUREVA consultant will visit your
            virtual home to help you create your perfect space.
          </p>

          <div
            aria-hidden="true"
            className="mx-auto mt-7 h-[1px] w-16 bg-walnut/45"
          />
        </motion.div>

        {/* Responsive 3 x 2 Desktop / 2 x 3 Tablet / 1-Column Mobile Grid */}
        <div
          role="group"
          aria-label="Spaces available to furnish"
          className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-7"
        >
          {EXPERIENCE_OPTIONS.map((option, index) => {
            const isSelected = selectedExperience === option.id

            return (
              <motion.div
                key={option.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.62,
                  delay: prefersReducedMotion ? 0 : 0.05 + index * 0.05,
                  ease: EDITORIAL_EASE,
                }}
                className="flex h-full flex-col"
              >
                <button
                  type="button"
                  disabled={isTransitioning}
                  aria-pressed={isSelected}
                  onClick={() => onChooseExperience?.(option.id)}
                  className={`group flex h-full w-full cursor-pointer flex-col overflow-hidden border text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-walnut disabled:cursor-wait ${
                    isSelected
                      ? 'border-deep-walnut bg-beige/40 shadow-[0_18px_42px_rgba(41,37,31,0.12)]'
                      : 'border-charcoal/14 bg-white/85 hover:border-walnut/75 hover:bg-white hover:shadow-[0_18px_44px_rgba(41,37,31,0.09)]'
                  }`}
                >
                  {/* Visual Preview */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-beige/35">
                    <ExperienceVisual option={option} />
                    {!option.isCollage && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/30 via-transparent to-transparent transition-opacity duration-500 group-hover:opacity-75"
                      />
                    )}

                    <span className="pointer-events-none absolute left-3.5 top-3.5 border border-cream/35 bg-charcoal/72 px-2.5 py-1 font-sans text-[9px] font-medium uppercase tracking-[0.2em] text-cream backdrop-blur-xs">
                      {option.number} &bull; {option.eyebrow}
                    </span>

                    {isSelected && (
                      <span className="pointer-events-none absolute right-3.5 top-3.5 inline-flex items-center gap-1 border border-deep-walnut bg-cream px-2.5 py-1 font-sans text-[9px] font-medium uppercase tracking-[0.16em] text-deep-walnut shadow-xs">
                        <Check className="h-3 w-3" strokeWidth={2.2} />
                        <span>Selected</span>
                      </span>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <h2 className="font-serif text-[1.55rem] font-normal leading-snug text-charcoal transition-colors duration-300 group-hover:text-deep-walnut sm:text-[1.72rem]">
                        {option.title}
                      </h2>
                      <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-charcoal/74">
                        {option.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-charcoal/10 pt-4">
                      <span
                        className={`font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] transition-colors ${
                          isSelected
                            ? 'text-deep-walnut'
                            : 'text-charcoal/70 group-hover:text-deep-walnut'
                        }`}
                      >
                        {isSelected ? 'Selected' : option.cta}
                      </span>
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center border transition-all duration-300 ${
                          isSelected
                            ? 'border-deep-walnut bg-deep-walnut text-cream'
                            : 'border-charcoal/18 bg-cream text-charcoal group-hover:border-deep-walnut group-hover:bg-deep-walnut group-hover:text-cream'
                        }`}
                      >
                        {isSelected ? (
                          <Check className="h-3.5 w-3.5" strokeWidth={2} />
                        ) : (
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                        )}
                      </span>
                    </div>
                  </div>
                </button>
              </motion.div>
            )
          })}
        </div>

        {/* Custom Space Name Field (shown smoothly when "Other Space" is selected) */}
        <AnimatePresence>
          {isOtherSelected && (
            <motion.div
              key="other-space-input"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="mx-auto mt-8 max-w-2xl border border-deep-walnut/40 bg-white p-6 shadow-[0_14px_36px_rgba(41,37,31,0.08)]"
            >
              <label
                htmlFor="aureva-custom-space-name"
                className="block font-sans text-[10.5px] font-semibold uppercase tracking-[0.22em] text-walnut"
              >
                Name Your Space
              </label>
              <p className="mt-1 font-sans text-[13px] text-charcoal/70">
                Tell us which space you would like to furnish (for example: Study
                Room, Kids Room, Balcony Lounge, or Guest Suite).
              </p>
              <input
                id="aureva-custom-space-name"
                type="text"
                value={customSpaceName}
                onChange={(e) => onChangeCustomSpaceName?.(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && readyToContinue && !isTransitioning) {
                    e.preventDefault()
                    onContinue?.()
                  }
                }}
                maxLength={60}
                placeholder="e.g., Study Room"
                autoFocus
                className="mt-3.5 h-12 w-full border border-charcoal/20 bg-cream/60 px-4 font-sans text-[14.5px] text-charcoal placeholder:text-charcoal/42 focus:border-deep-walnut focus:bg-white focus:outline-none"
              />
              <div className="mt-2 flex items-center justify-between gap-2 font-sans text-[11.5px]">
                {customSpaceName.length > 0 && !nameCheck.valid ? (
                  <span role="alert" className="text-deep-walnut">
                    {nameCheck.error}
                  </span>
                ) : (
                  <span className="text-charcoal/55">
                    Required to continue with Other Space
                  </span>
                )}
                <span className="text-charcoal/45">
                  {customSpaceName.length}/60
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Bottom Sticky Continue Action Bar */}
      <footer className="sticky bottom-0 z-20 border-t border-charcoal/12 bg-cream/96 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-stretch justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-8 lg:px-12">
          <div className="flex items-center justify-between gap-4 sm:justify-start">
            <Link
              to="/"
              className="inline-flex h-11 items-center gap-2 border border-charcoal/22 bg-white px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal hover:bg-beige/40"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Back</span>
            </Link>
            <p className="truncate font-sans text-[12.5px] text-charcoal/74">
              {summaryLabel}
            </p>
          </div>

          {isOtherSelected && (
            <button
              type="button"
              disabled={!readyToContinue || isTransitioning}
              onClick={onContinue}
              className="inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-8 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </footer>
    </main>
  )
}
