import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import heroImage from '../../assets/images/hero.jpg'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function CollectionsHero({ onExploreClick }) {
  return (
    <section className="relative flex min-h-[540px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[620px] lg:min-h-[calc(100svh-118px)]">
      <motion.img
        src={heroImage}
        alt="Luxury minimalist living room interior bathed in natural afternoon light"
        initial={{ scale: 1.07, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: EDITORIAL_EASE }}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Left-weighted editorial scrim */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(41,37,31,0.82) 0%, rgba(41,37,31,0.52) 52%, rgba(41,37,31,0.22) 100%)',
        }}
      />

      <Container className="relative z-10 py-20 sm:py-24">
        <div className="max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: EDITORIAL_EASE }}
            className="font-sans text-[11px] font-medium uppercase tracking-[0.3em] text-beige"
          >
            The Art of Living
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.88, delay: 0.2, ease: EDITORIAL_EASE }}
            className="mt-5 font-serif text-[2.85rem] font-normal leading-[1.06] tracking-[-0.015em] text-cream sm:text-[3.85rem] lg:text-[4.6rem]"
          >
            Spaces Curated for the Way You Live.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.82, delay: 0.34, ease: EDITORIAL_EASE }}
            className="mt-6 max-w-lg font-sans text-[15px] leading-[1.8] text-cream/86 sm:text-[15.5px]"
          >
            Discover thoughtfully curated furniture collections that bring
            together timeless design, everyday comfort and the beauty of
            intentional living.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.78, delay: 0.48, ease: EDITORIAL_EASE }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={onExploreClick}
              className="group inline-flex cursor-pointer items-center justify-center gap-3 bg-cream px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:bg-beige"
            >
              <span>Explore Collections</span>
              <ArrowDown
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                strokeWidth={1.5}
              />
            </button>

            <Link
              to="/shop"
              className="group inline-flex items-center justify-center gap-3 border border-cream/50 px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:border-cream hover:bg-cream/10"
            >
              <span>Shop All Furniture</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
          </motion.div>
        </div>
      </Container>
    </section>
  )
}
