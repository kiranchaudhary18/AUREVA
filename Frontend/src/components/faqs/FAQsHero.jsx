import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight, Search, X } from 'lucide-react'
import heroImage from '../../assets/images/shop-hero.jpg'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function FAQsHero({ searchQuery, onSearchChange, onClearSearch }) {
  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      const target = document.getElementById('faq-list')
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }

  return (
    <section className="relative flex min-h-[460px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[520px] lg:min-h-[560px]">
      <motion.img
        src={heroImage}
        alt="Warm minimalist interior featuring neutral seating and natural timber in soft light"
        initial={{ scale: 1.06, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.15, ease: EDITORIAL_EASE }}
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(41,37,31,0.54) 0%, rgba(41,37,31,0.66) 55%, rgba(41,37,31,0.82) 100%)',
        }}
      />

      <Container className="relative z-10 py-24 text-center sm:py-28">
        <motion.nav
          aria-label="Breadcrumb"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.04, ease: EDITORIAL_EASE }}
          className="mb-8 flex items-center justify-center gap-2 font-sans text-[11px] uppercase tracking-[0.2em] text-cream/75"
        >
          <Link to="/" className="transition-colors hover:text-cream">
            Home
          </Link>
          <ChevronRight className="h-3 w-3 text-beige/70" strokeWidth={1.5} />
          <span className="text-beige">FAQs</span>
        </motion.nav>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: EDITORIAL_EASE }}
          className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-beige"
        >
          Aureva Customer Support
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.2, ease: EDITORIAL_EASE }}
          className="mx-auto mt-4 max-w-3xl font-serif text-[2.7rem] font-normal leading-[1.07] tracking-[-0.015em] text-cream sm:text-[3.7rem] lg:text-[4.3rem]"
        >
          Questions? We&apos;re Here to Help.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: EDITORIAL_EASE }}
          className="mx-auto mt-5 max-w-xl font-sans text-[14.5px] leading-[1.82] text-cream/88 sm:text-[15.5px]"
        >
          Find helpful answers about shopping, orders, delivery, payments,
          furniture care and more.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, delay: 0.42, ease: EDITORIAL_EASE }}
          className="mx-auto mt-9 max-w-xl"
        >
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-charcoal/55"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search questions (e.g., delivery, warranty, payment)..."
              aria-label="Search frequently asked questions"
              className="h-13 w-full border border-cream/70 bg-cream/96 pl-12 pr-11 font-sans text-[14px] text-charcoal placeholder:text-charcoal/50 transition-colors focus:border-walnut focus:bg-cream focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center text-charcoal/60 transition-colors hover:text-charcoal"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            )}
          </div>
        </motion.div>
      </Container>
    </section>
  )
}
