import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ChevronRight } from 'lucide-react'
import heroImage from '../../assets/images/inspiration-dining.jpg'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function WarrantyHero() {
  return (
    <section className="relative flex min-h-[480px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[540px] lg:min-h-[600px]">
      <motion.img
        src={heroImage}
        alt="Warm minimalist dining room featuring solid oak table, sculpted wooden chairs, and calm natural sunlight"
        initial={{ scale: 1.06, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: EDITORIAL_EASE }}
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(41,37,31,0.52) 0%, rgba(41,37,31,0.64) 55%, rgba(41,37,31,0.8) 100%)',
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
          <span className="text-beige">Warranty</span>
        </motion.nav>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: EDITORIAL_EASE }}
          className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-beige"
        >
          Aureva Care &amp; Protection
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.2, ease: EDITORIAL_EASE }}
          className="mx-auto mt-4 max-w-3xl font-serif text-[2.7rem] font-normal leading-[1.07] tracking-[-0.015em] text-cream sm:text-[3.7rem] lg:text-[4.35rem]"
        >
          Made to Last. Designed to Be Loved.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.32, ease: EDITORIAL_EASE }}
          className="mx-auto mt-5 max-w-xl font-sans text-[14.5px] leading-[1.82] text-cream/88 sm:text-[15.5px]"
        >
          Every piece of furniture deserves thoughtful care. Learn more about
          AUREVA warranty information and how to get assistance when you need
          it.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.44, ease: EDITORIAL_EASE }}
          className="mt-9 flex justify-center"
        >
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/contact"
              className="group inline-flex items-center gap-3 border border-cream/80 bg-cream/95 px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:border-cream hover:bg-cream"
            >
              <span>Contact Support</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  )
}
