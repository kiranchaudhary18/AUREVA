import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Box, Sparkles } from 'lucide-react'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import { getExperienceById } from '../../constants/experienceConfig'
import {
  EXPERIENCE_IMAGE_MAP,
  ROOM_COLLAGE_IMAGES,
} from '../../constants/experienceImages'

/**
 * Clean luxury placeholder destination shown after selecting an experience card
 * whose dedicated configuration/walkthrough screen arrives in the next step.
 * Preserves selection on Back navigation and keeps the live 3D Home accessible.
 */
export function ExperienceStagePlaceholder({
  selectedExperience,
  customSpaceName = '',
  isTransitioning = false,
  onBack,
  onOpenFreeExplore,
}) {
  const prefersReducedMotion = useReducedMotion()
  const option = getExperienceById(selectedExperience)

  if (!option) {
    return null
  }

  return (
    <main
      aria-labelledby="aureva-stage-placeholder-heading"
      className="flex min-h-[100dvh] w-full flex-col bg-cream text-charcoal"
    >
      {/* Minimal Top Bar with Clear Back Option */}
      <header className="border-b border-charcoal/10 bg-cream/95">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:py-5">
          <button
            type="button"
            disabled={isTransitioning}
            onClick={onBack}
            className="group inline-flex cursor-pointer items-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:text-deep-walnut focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-walnut disabled:opacity-50"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
              strokeWidth={1.5}
            />
            <span>Back to Experiences</span>
          </button>

          <Link
            to="/"
            className="font-serif text-[1rem] tracking-[0.26em] text-charcoal sm:text-[1.15rem]"
          >
            AUREVA
          </Link>

          <Link
            to="/shop"
            className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal/70 transition-colors hover:text-deep-walnut"
          >
            Shop
          </Link>
        </div>
      </header>

      {/* Editorial Destination Card */}
      <section className="mx-auto flex w-full max-w-6xl flex-1 items-center px-5 py-12 sm:px-8 sm:py-16">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="grid w-full grid-cols-1 overflow-hidden border border-charcoal/14 bg-white/85 shadow-[0_24px_60px_rgba(41,37,31,0.08)] lg:grid-cols-12"
        >
          {/* Preview Side */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-beige/40 lg:col-span-6 lg:aspect-auto lg:min-h-[420px]">
            {option.isCollage ? (
              <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-[2px] bg-cream/90">
                {ROOM_COLLAGE_IMAGES.map((tile) => (
                  <div key={tile.label} className="relative overflow-hidden">
                    <img
                      src={tile.src}
                      alt={tile.label}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <img
                src={EXPERIENCE_IMAGE_MAP[option.imageKey]}
                alt={option.imageAlt}
                className="h-full w-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/35 via-transparent to-transparent"
            />
            <span className="pointer-events-none absolute left-5 top-5 border border-cream/35 bg-charcoal/75 px-3 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.22em] text-cream">
              {option.number} &bull; {option.eyebrow}
            </span>
          </div>

          {/* Copy & Actions Side */}
          <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6 lg:p-12">
            <div>
              <p className="inline-flex items-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Next Step Coming Soon</span>
              </p>

              <h1
                id="aureva-stage-placeholder-heading"
                className="mt-3 font-serif text-[2rem] font-normal leading-tight text-charcoal sm:text-[2.5rem]"
              >
                {selectedExperience === 'other-space' && customSpaceName.trim()
                  ? customSpaceName.trim()
                  : option.title}
              </h1>

              <p className="mt-2 font-serif text-[1.15rem] italic text-deep-walnut">
                {option.nextStageTitle}
              </p>

              <p className="mt-5 font-sans text-[14.5px] leading-relaxed text-charcoal/76">
                {option.nextStageSubtitle}
              </p>

              {option.upcomingHighlights?.length > 0 && (
                <div className="mt-7 flex flex-wrap gap-2">
                  {option.upcomingHighlights.map((item) => (
                    <span
                      key={item}
                      className="border border-charcoal/14 bg-cream px-3 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal/80"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-9 flex flex-col gap-3 border-t border-charcoal/10 pt-7 sm:flex-row">
              <button
                type="button"
                disabled={isTransitioning}
                onClick={onOpenFreeExplore}
                className="group inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-6 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut disabled:opacity-55"
              >
                <Box className="h-4 w-4" strokeWidth={1.5} />
                <span>Explore Current 3D Home</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                />
              </button>

              <button
                type="button"
                disabled={isTransitioning}
                onClick={onBack}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 border border-charcoal/22 bg-cream px-6 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal hover:bg-beige/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut disabled:opacity-55"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Change Experience</span>
              </button>
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  )
}
