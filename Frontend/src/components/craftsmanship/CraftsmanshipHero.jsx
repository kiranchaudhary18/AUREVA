import { motion } from 'framer-motion'
import heroImage from '../../assets/images/editorial-banner.jpg'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function CraftsmanshipHero() {
  return (
    <section className="relative flex min-h-[520px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[580px] lg:min-h-[650px]">
      <motion.img
        src={heroImage}
        alt="Warm minimalist architectural interior showcasing natural walnut wood, woven textures, and soft daylight"
        initial={{ scale: 1.07, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: EDITORIAL_EASE }}
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(41,37,31,0.48) 0%, rgba(41,37,31,0.6) 55%, rgba(41,37,31,0.74) 100%)',
        }}
      />

      <Container className="relative z-10 py-24 text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: EDITORIAL_EASE }}
          className="font-sans text-[11px] font-medium uppercase tracking-[0.3em] text-beige"
        >
          The Aureva Standard
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.88, delay: 0.18, ease: EDITORIAL_EASE }}
          className="mx-auto mt-5 max-w-4xl font-serif text-[2.8rem] font-normal leading-[1.06] tracking-[-0.015em] text-cream sm:text-[3.85rem] lg:text-[4.55rem]"
        >
          Crafted With Purpose. Designed to Last.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.82, delay: 0.34, ease: EDITORIAL_EASE }}
          className="mx-auto mt-6 max-w-xl font-sans text-[15px] leading-[1.8] text-cream/88 sm:text-[16px]"
        >
          Every detail matters. Discover the thought, care and design philosophy
          behind the furniture that makes a house feel like home.
        </motion.p>
      </Container>
    </section>
  )
}
