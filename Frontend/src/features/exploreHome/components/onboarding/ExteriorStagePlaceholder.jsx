import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Box, Sparkles } from 'lucide-react'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import {
  getHomeLayoutById,
  getHomeLayoutByType,
  getRoomCountSummary,
} from '../../constants/homeLayouts'
import { FloorPlanPreview } from './FloorPlanPreview'

/**
 * Clean luxury placeholder for the upcoming Exterior Home View stage (Step 4+).
 * Deliberately contains no 3D exterior house, doorbell animation, or character yet.
 */
export function ExteriorStagePlaceholder({
  selectedHomeType = null,
  selectedLayoutId = null,
  isTransitioning = false,
  onBackToHomeConfig,
  onBackToExperiences,
  onOpenFreeExplore,
}) {
  const prefersReducedMotion = useReducedMotion()
  const layout =
    getHomeLayoutById(selectedLayoutId) || getHomeLayoutByType(selectedHomeType)

  return (
    <main
      aria-labelledby="aureva-exterior-placeholder-heading"
      className="flex min-h-[100dvh] w-full flex-col bg-cream text-charcoal"
    >
      {/* Top Bar */}
      <header className="border-b border-charcoal/10 bg-cream/95">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:py-5">
          <button
            type="button"
            disabled={isTransitioning}
            onClick={onBackToHomeConfig}
            className="group inline-flex cursor-pointer items-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:text-deep-walnut focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-walnut disabled:opacity-50"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
              strokeWidth={1.5}
            />
            <span>Change Layout</span>
          </button>

          <Link
            to="/"
            className="font-serif text-[1rem] tracking-[0.26em] text-charcoal sm:text-[1.15rem]"
          >
            AUREVA
          </Link>

          <button
            type="button"
            disabled={isTransitioning}
            onClick={onBackToExperiences}
            className="cursor-pointer font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal/70 transition-colors hover:text-deep-walnut disabled:opacity-50"
          >
            Experiences
          </button>
        </div>
      </header>

      {/* Main Content */}
      <section className="mx-auto flex w-full max-w-6xl flex-1 items-center px-5 py-12 sm:px-8 sm:py-16">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="grid w-full grid-cols-1 overflow-hidden border border-charcoal/14 bg-white/90 shadow-[0_24px_60px_rgba(41,37,31,0.08)] lg:grid-cols-12"
        >
          {/* Blueprint Preview */}
          <div className="border-b border-charcoal/12 bg-cream p-6 sm:p-8 lg:col-span-6 lg:border-b-0 lg:border-r">
            {layout ? (
              <>
                <p className="mb-3 font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
                  Confirmed Selection &bull; {getRoomCountSummary(layout)}
                </p>
                <div className="aspect-[100/68] w-full overflow-hidden border border-charcoal/15 bg-cream">
                  <FloorPlanPreview layout={layout} large />
                </div>
              </>
            ) : (
              <div className="flex h-full min-h-[260px] items-center justify-center border border-charcoal/12 bg-beige/30 p-8 text-center">
                <p className="font-sans text-[13px] text-charcoal/70">
                  No layout selected yet.
                </p>
              </div>
            )}
          </div>

          {/* Upcoming Stage Description */}
          <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6 lg:p-12">
            <div>
              <p className="inline-flex items-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Exterior View &bull; Next Step</span>
              </p>

              <h1
                id="aureva-exterior-placeholder-heading"
                className="mt-3 font-serif text-[2.1rem] font-normal leading-tight text-charcoal sm:text-[2.6rem]"
              >
                {layout ? `${layout.title} Residence Selected` : 'Home Exterior View'}
              </h1>

              <p className="mt-4 font-sans text-[14.5px] leading-relaxed text-charcoal/76">
                Your preferred layout has been saved. In the next step, you will
                arrive outside your selected residence, ring the front doorbell,
                and be personally welcomed inside by an AUREVA furniture
                consultant.
              </p>

              {layout?.rooms?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {layout.rooms.map((room) => (
                    <span
                      key={room.id}
                      className="border border-charcoal/14 bg-cream px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal/80"
                    >
                      {room.name}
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
                onClick={onBackToHomeConfig}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 border border-charcoal/22 bg-cream px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal hover:bg-beige/55 disabled:opacity-55"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Back</span>
              </button>
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  )
}
