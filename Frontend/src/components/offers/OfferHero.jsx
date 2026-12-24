import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowDown, ChevronRight } from 'lucide-react'
import { parseOfferDate } from '../../hooks/useActiveOffer'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

function formatValidityRange(startDate, endDate) {
  const startMs = parseOfferDate(startDate)
  const endMs = parseOfferDate(endDate)
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return null

  const fmt = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  if (startMs !== null && endMs !== null) {
    return `${fmt.format(new Date(startMs))} – ${fmt.format(new Date(endMs))}`
  }
  if (endMs !== null) return `Valid until ${fmt.format(new Date(endMs))}`
  if (startMs !== null) return `From ${fmt.format(new Date(startMs))}`
  return null
}

export function OfferHero({ offer, onExploreClick }) {
  const validityText = formatValidityRange(offer.startDate, offer.endDate)

  return (
    <section className="relative flex min-h-[480px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[540px] lg:min-h-[600px]">
      <motion.img
        src={offer.bannerImage}
        alt={offer.title}
        initial={{ scale: 1.06, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.15, ease: EDITORIAL_EASE }}
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(41,37,31,0.5) 0%, rgba(41,37,31,0.62) 55%, rgba(41,37,31,0.82) 100%)',
        }}
      />

      <Container className="relative z-10 py-24 text-center sm:py-28">
        {/* Breadcrumb */}
        <motion.nav
          aria-label="Breadcrumb"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.04, ease: EDITORIAL_EASE }}
          className="mb-8 flex flex-wrap items-center justify-center gap-2 font-sans text-[11px] uppercase tracking-[0.2em] text-cream/75"
        >
          <Link to="/" className="transition-colors hover:text-cream">
            Home
          </Link>
          <ChevronRight className="h-3 w-3 text-beige/70" strokeWidth={1.5} />
          <Link to="/collections" className="transition-colors hover:text-cream">
            Special Offers
          </Link>
          <ChevronRight className="h-3 w-3 text-beige/70" strokeWidth={1.5} />
          <span className="text-beige">{offer.title}</span>
        </motion.nav>

        {offer.discountLabel && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EDITORIAL_EASE }}
            className="mx-auto inline-flex border border-beige/50 bg-charcoal/45 px-4 py-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-beige"
          >
            {offer.discountLabel}
          </motion.p>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.18, ease: EDITORIAL_EASE }}
          className="mx-auto mt-5 max-w-3xl font-serif text-[2.75rem] font-normal leading-[1.06] tracking-[-0.015em] text-cream sm:text-[3.8rem] lg:text-[4.45rem]"
        >
          {offer.title}
        </motion.h1>

        {offer.subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.28, ease: EDITORIAL_EASE }}
            className="mt-3 font-serif text-[1.35rem] italic text-beige/95 sm:text-[1.55rem]"
          >
            {offer.subtitle}
          </motion.p>
        )}

        {offer.description && (
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.78, delay: 0.36, ease: EDITORIAL_EASE }}
            className="mx-auto mt-5 max-w-xl font-sans text-[14.5px] leading-[1.82] text-cream/86 sm:text-[15.5px]"
          >
            {offer.description}
          </motion.p>
        )}

        {validityText && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.42, ease: EDITORIAL_EASE }}
            className="mt-5 font-sans text-[11px] uppercase tracking-[0.22em] text-cream/72"
          >
            Configurable demo window: {validityText}
          </motion.p>
        )}

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.48, ease: EDITORIAL_EASE }}
          className="mt-9 flex justify-center"
        >
          <motion.button
            type="button"
            onClick={onExploreClick}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="group inline-flex cursor-pointer items-center gap-3 border border-cream/80 bg-cream/95 px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:border-cream hover:bg-cream"
          >
            <span>Explore Eligible Furniture</span>
            <ArrowDown
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
              strokeWidth={1.5}
            />
          </motion.button>
        </motion.div>
      </Container>
    </section>
  )
}
