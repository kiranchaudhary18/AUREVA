import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import heroImage from '../../assets/images/brand-intro.jpg'
import { PRIVACY_META } from '../../data/privacyPolicy'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function PrivacyHero() {
  return (
    <section className="relative flex min-h-[390px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[430px]">
      <motion.img
        src={heroImage}
        alt="Calm minimalist architectural interior with soft light and natural wood tones"
        initial={{ scale: 1.05, opacity: 0.8 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.15, ease: EDITORIAL_EASE }}
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(41,37,31,0.68) 0%, rgba(41,37,31,0.78) 60%, rgba(41,37,31,0.88) 100%)',
        }}
      />

      <Container className="relative z-10 py-20 text-center sm:py-24">
        <motion.nav
          aria-label="Breadcrumb"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.04, ease: EDITORIAL_EASE }}
          className="mb-7 flex items-center justify-center gap-2 font-sans text-[11px] uppercase tracking-[0.2em] text-cream/75"
        >
          <Link to="/" className="transition-colors hover:text-cream">
            Home
          </Link>
          <ChevronRight className="h-3 w-3 text-beige/70" strokeWidth={1.5} />
          <span className="text-beige">Privacy Policy</span>
        </motion.nav>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: EDITORIAL_EASE }}
          className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-beige"
        >
          Aureva Legal Information
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.2, ease: EDITORIAL_EASE }}
          className="mx-auto mt-4 max-w-3xl font-serif text-[2.65rem] font-normal leading-[1.08] tracking-[-0.015em] text-cream sm:text-[3.55rem] lg:text-[4.15rem]"
        >
          Your Privacy Matters.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, delay: 0.3, ease: EDITORIAL_EASE }}
          className="mx-auto mt-5 max-w-2xl font-sans text-[14.5px] leading-[1.82] text-cream/86 sm:text-[15.5px]"
        >
          At AUREVA, we believe trust is an essential part of every customer
          experience. This Privacy Policy explains how personal information may
          be collected, used and handled when you interact with our website.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.42, ease: EDITORIAL_EASE }}
          className="mx-auto mt-9 flex max-w-2xl flex-col items-center justify-center gap-4 border-t border-cream/18 pt-6 sm:flex-row sm:gap-10"
        >
          <div className="text-center">
            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.24em] text-beige/85">
              Effective Date
            </p>
            <p className="mt-1 font-sans text-[13px] text-cream/88">
              {PRIVACY_META.effectiveDate || PRIVACY_META.effectiveDateDisplay}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="hidden h-7 w-px bg-cream/20 sm:block"
          />
          <div className="text-center">
            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.24em] text-beige/85">
              Last Updated
            </p>
            <p className="mt-1 font-sans text-[13px] text-cream/88">
              {PRIVACY_META.lastUpdated || PRIVACY_META.lastUpdatedDisplay}
            </p>
          </div>
        </motion.div>
      </Container>
    </section>
  )
}
