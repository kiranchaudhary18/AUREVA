import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import heroImage from '../../assets/images/editorial-banner.jpg'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function RoomVisualizerHero({ onStartDesigning, onHowItWorks }) {
  return (
    <section className="relative overflow-hidden border-b border-charcoal/10 bg-cream">
      {/* Subtle architectural frame accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 hidden h-full w-1/3 bg-beige/35 lg:block"
      />

      <Container className="relative py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-6">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
              className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut"
            >
              Introducing AUREVA AI Room Studio
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: EDITORIAL_EASE }}
              className="mt-4 font-serif text-[2.7rem] font-normal leading-[1.06] tracking-[-0.01em] text-charcoal sm:text-[3.6rem] xl:text-[4.25rem]"
            >
              Visualize Your Dream Space
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16, ease: EDITORIAL_EASE }}
              className="mt-5 max-w-lg font-sans text-[15px] leading-[1.8] text-charcoal/76"
            >
              Bring your room to life. Explore AUREVA furniture in your own
              space before you make it yours.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: EDITORIAL_EASE }}
              className="mt-6 border-l border-walnut/55 pl-4"
            >
              <p className="font-serif text-[1.25rem] italic text-deep-walnut">
                See Your Space in a New Light.
              </p>
              <p className="mt-1 max-w-md font-sans text-[13px] leading-relaxed text-charcoal/68">
                Upload a photograph, choose your aesthetic direction, and pair
                curated AUREVA pieces directly inside our calm studio workspace.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.32, ease: EDITORIAL_EASE }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={onStartDesigning}
                className="group inline-flex cursor-pointer items-center gap-2.5 bg-charcoal px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
              >
                <span>Start Designing</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </button>

              <button
                type="button"
                onClick={onHowItWorks}
                className="group inline-flex cursor-pointer items-center gap-2 border border-charcoal/25 bg-cream px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors duration-300 hover:border-charcoal"
              >
                <span>How It Works</span>
                <ArrowDown
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                  strokeWidth={1.5}
                />
              </button>
            </motion.div>
          </div>

          {/* Right Lifestyle Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.95, delay: 0.12, ease: EDITORIAL_EASE }}
            className="relative lg:col-span-6"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-charcoal/12 bg-beige shadow-[0_24px_60px_rgba(41,37,31,0.08)] sm:aspect-[16/11]">
              <img
                src={heroImage}
                alt="Sunlit minimalist living room styled with walnut coffee table, neutral sofa, and brass arc floor lamp"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(41,37,31,0.02) 55%, rgba(41,37,31,0.28) 100%)',
                }}
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 border border-cream/35 bg-charcoal/65 px-4 py-2.5 text-cream sm:bottom-5 sm:left-5 sm:right-auto">
                <div>
                  <p className="font-sans text-[9.5px] uppercase tracking-[0.22em] text-beige">
                    Studio Workspace
                  </p>
                  <p className="mt-0.5 font-serif text-[1rem] leading-snug">
                    Upload &bull; Curate &bull; Visualize
                  </p>
                </div>
              </div>
            </div>

            {/* Subtle editorial corner hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none -bottom-4 -right-4 hidden h-24 w-24 border-b border-r border-walnut/45 lg:absolute lg:block"
            />
          </motion.div>
        </div>
      </Container>
    </section>
  )
}
