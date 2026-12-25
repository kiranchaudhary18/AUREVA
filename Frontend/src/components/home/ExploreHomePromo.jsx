import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import defaultPromoImage from '../../assets/images/explore-home-promo.jpg'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const HIGHLIGHT_ROOMS = [
  'Living Room',
  'Bedroom',
  'Dining Room',
  'Workspace',
]

/**
 * Editorial promotional section introducing AUREVA's Interactive 3D Home Experience.
 * Positioned exclusively on the homepage as the single entry point to `/explore-home`
 * (no navbar or footer links).
 */
export function ExploreHomePromo({ image = defaultPromoImage }) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <section
      aria-labelledby="explore-dream-home-heading"
      className="relative overflow-hidden bg-charcoal text-cream"
    >
      <Container className="py-20 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-20">
          {/* Left: Architectural Residence Image */}
          <motion.div
            initial={
              prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.985 }
            }
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
            className="lg:col-span-7"
          >
            <Link
              to="/explore-home"
              aria-label="Explore 3D Home — open interactive residence preview"
              className="group relative block aspect-[4/3] w-full overflow-hidden border border-cream/15 bg-deep-walnut/30 shadow-[0_24px_60px_rgba(0,0,0,0.28)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-beige"
            >
              <img
                src={image}
                alt="Sunlit modern architectural open-plan residence featuring AUREVA sculpted sofa, walnut coffee table, dining table, and bedroom sanctuary"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/35 via-transparent to-transparent transition-opacity duration-500 group-hover:opacity-75"
              />
            </Link>
          </motion.div>

          {/* Right: Editorial Copy & CTA */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, delay: 0.1, ease: EDITORIAL_EASE }}
            className="lg:col-span-5"
          >
            <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.28em] text-beige">
              A New Way to Experience Aureva
            </p>

            <h2
              id="explore-dream-home-heading"
              className="mt-4 font-serif text-[2.5rem] font-normal leading-[1.06] text-cream sm:text-[3.15rem] lg:text-[3.6rem]"
            >
              Explore Your Dream Home
            </h2>

            <p className="mt-3 font-serif text-[1.25rem] italic leading-snug text-beige sm:text-[1.4rem]">
              Step Inside a World Designed Around You.
            </p>

            <p className="mt-6 max-w-lg font-sans text-[14.5px] leading-relaxed text-cream/80 sm:text-[15px]">
              Discover a beautifully designed virtual home where you can explore
              different rooms, interact with furniture, discover real AUREVA
              products and shop your favorite pieces — all in one immersive
              experience.
            </p>

            {/* Subtle Room List */}
            <div className="mt-7 flex flex-wrap gap-2">
              {HIGHLIGHT_ROOMS.map((room) => (
                <span
                  key={room}
                  className="border border-cream/18 px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-beige/90"
                >
                  {room}
                </span>
              ))}
            </div>

            {/* Primary CTA */}
            <div className="mt-9">
              <Link
                to="/explore-home"
                className="group inline-flex h-13 items-center justify-center gap-3 bg-cream px-8 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-all duration-300 hover:bg-beige focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-beige"
              >
                <span>Explore 3D Home</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  )
}
