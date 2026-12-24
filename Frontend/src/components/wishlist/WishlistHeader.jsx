import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function WishlistHeader({ count }) {
  const countLabel =
    count === 1
      ? '1 thoughtfully selected piece'
      : `${count} thoughtfully selected pieces`

  return (
    <section className="border-b border-charcoal/10 bg-beige/30 py-14 sm:py-20 lg:py-24">
      <Container>
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.2em] text-charcoal/58"
        >
          <Link to="/" className="transition-colors hover:text-deep-walnut">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-50" strokeWidth={1.5} />
          <span className="text-charcoal">Wishlist</span>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-2xl">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
              Saved Pieces
            </p>
            <h1 className="mt-3 font-serif text-[2.65rem] font-normal leading-[1.06] text-charcoal sm:text-[3.5rem] lg:text-[4rem]">
              My Wishlist
            </h1>
            <p className="mt-4 max-w-xl font-sans text-[14.5px] leading-[1.8] text-charcoal/74 sm:text-[15px]">
              A collection of pieces you&apos;ve fallen in love with. Save your
              favourites and bring your dream space to life.
            </p>
          </div>

          <div className="shrink-0 border-l border-walnut/35 pl-5 sm:text-right sm:border-l-0 sm:border-r sm:pl-0 sm:pr-5">
            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-walnut">
              Curated Selection
            </p>
            <p
              aria-live="polite"
              className="mt-1 font-serif text-[1.4rem] font-normal text-charcoal"
            >
              {countLabel}
            </p>
          </div>
        </motion.div>
      </Container>
    </section>
  )
}
