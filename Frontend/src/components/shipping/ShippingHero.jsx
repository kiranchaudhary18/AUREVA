import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import heroImage from '../../assets/images/inspiration-living.jpg'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function ShippingHero() {
  const handleScrollToOverview = () => {
    const target = document.getElementById('shipping-overview')
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <section className="relative flex min-h-[460px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[520px] lg:min-h-[580px]">
      <motion.img
        src={heroImage}
        alt="Warm minimalist living space styled with natural oak furniture and cream upholstery in soft sunlight"
        initial={{ scale: 1.06, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: EDITORIAL_EASE }}
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(41,37,31,0.5) 0%, rgba(41,37,31,0.62) 55%, rgba(41,37,31,0.78) 100%)',
        }}
      />

      <Container className="relative z-10 py-24 text-center sm:py-28">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: EDITORIAL_EASE }}
          className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-beige"
        >
          Delivery Information
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.18, ease: EDITORIAL_EASE }}
          className="mx-auto mt-4 max-w-3xl font-serif text-[2.7rem] font-normal leading-[1.07] tracking-[-0.015em] text-cream sm:text-[3.7rem] lg:text-[4.35rem]"
        >
          From Our Space to Yours.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: EDITORIAL_EASE }}
          className="mx-auto mt-5 max-w-xl font-sans text-[14.5px] leading-[1.82] text-cream/88 sm:text-[15.5px]"
        >
          Everything you need to know about shipping, delivery and receiving
          your AUREVA furniture.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.42, ease: EDITORIAL_EASE }}
          className="mt-9 flex justify-center"
        >
          <motion.button
            type="button"
            onClick={handleScrollToOverview}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="group inline-flex cursor-pointer items-center gap-3 border border-cream/75 bg-cream/95 px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:border-cream hover:bg-cream"
          >
            <span>Explore Delivery Information</span>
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
