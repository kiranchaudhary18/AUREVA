import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function ShopHero({ image, activeCategoryLabel }) {
  return (
    <section className="relative overflow-hidden bg-charcoal">
      <div className="relative min-h-[340px] sm:min-h-[390px] lg:min-h-[430px] flex items-center">
        <motion.img
          src={image}
          alt="Sunlit AUREVA living room collection showcasing oak, walnut, and warm linen furniture"
          initial={{ scale: 1.06, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: EDITORIAL_EASE }}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Refined editorial charcoal scrim */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(41,37,31,0.78) 0%, rgba(41,37,31,0.52) 55%, rgba(41,37,31,0.34) 100%)',
          }}
        />

        <Container className="relative z-10 py-16 sm:py-20">
          {/* Breadcrumb */}
          <motion.nav
            aria-label="Breadcrumb"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
            className="flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.2em] text-cream/78"
          >
            <Link to="/" className="transition-colors hover:text-cream">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" strokeWidth={1.5} />
            <span className={activeCategoryLabel ? 'text-cream/78' : 'text-cream'}>
              Shop
            </span>
            {activeCategoryLabel && (
              <>
                <ChevronRight
                  className="h-3.5 w-3.5 opacity-60"
                  strokeWidth={1.5}
                />
                <span className="text-cream">{activeCategoryLabel}</span>
              </>
            )}
          </motion.nav>

          {/* Editorial Copy */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: EDITORIAL_EASE }}
            className="mt-6 font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-beige"
          >
            The Aureva Collection
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.18, ease: EDITORIAL_EASE }}
            className="mt-3 max-w-2xl font-serif text-[2.45rem] font-normal leading-[1.08] text-cream sm:text-[3.35rem] lg:text-[3.85rem]"
          >
            Furniture for Every Way of Living.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.28, ease: EDITORIAL_EASE }}
            className="mt-5 max-w-xl font-sans text-[14.5px] leading-relaxed text-cream/86 sm:text-[15.5px]"
          >
            Explore our thoughtfully curated collection of timeless furniture,
            designed to bring beauty and comfort into every corner of your home.
          </motion.p>
        </Container>
      </div>
    </section>
  )
}
