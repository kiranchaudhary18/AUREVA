import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { InteractiveFurnitureImage } from './InteractiveFurnitureImage'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function BrandIntroduction({ image }) {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-32">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* Editorial Image with Interactive Hotspot */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ clipPath: 'inset(6% 0% 0% 0%)', opacity: 0.85 }}
              whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.95, ease: EDITORIAL_EASE }}
              className="aspect-[4/5] w-full overflow-hidden bg-beige"
            >
              <InteractiveFurnitureImage
                imageId="homepage-brand-intro"
                image={image}
                alt="Solid wood bedside table styled with art books and warm ceramic objects in natural sunlight"
                lazy
                cardMode="overlay"
                showHint
              />
            </motion.div>
          </div>

          {/* Copy Column */}
          <AnimatedSection className="lg:col-span-6 lg:pl-6" delay={0.12}>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
              The Aureva Philosophy
            </p>

            <h2 className="mt-4 font-serif text-[2.35rem] font-normal leading-[1.1] tracking-[-0.01em] text-charcoal sm:text-[3rem] lg:text-[3.4rem]">
              Spaces That Tell Your Story.
            </h2>

            <p className="mt-6 max-w-lg font-sans text-[15px] leading-[1.8] text-charcoal/76 sm:text-[15.5px]">
              Every piece we curate brings together thoughtful craftsmanship,
              timeless aesthetics and everyday comfort. Rooted in honest
              materials &mdash; solid walnut, honed travertine, and breathable
              natural linens &mdash; our designs age gracefully alongside the
              homes they inhabit.
            </p>

            <div className="mt-9 grid max-w-md grid-cols-2 gap-6 border-y border-charcoal/12 py-6">
              <div>
                <p className="font-serif text-3xl text-charcoal sm:text-[2.1rem]">
                  100%
                </p>
                <p className="mt-1 font-sans text-[11px] uppercase tracking-[0.18em] text-charcoal/62">
                  Sustainably Sourced Timber
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl text-charcoal sm:text-[2.1rem]">
                  10-Year
                </p>
                <p className="mt-1 font-sans text-[11px] uppercase tracking-[0.18em] text-charcoal/62">
                  Structural Warranty
                </p>
              </div>
            </div>

            <div className="mt-9">
              <Link
                to="/about"
                className="group link-editorial gap-2.5 pb-1 font-sans text-[11.5px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors hover:text-deep-walnut"
              >
                <span>Discover Our Story</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </Container>
    </section>
  )
}
