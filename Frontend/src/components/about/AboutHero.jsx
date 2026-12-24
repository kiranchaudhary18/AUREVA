import { motion } from 'framer-motion'
import heroImage from '../../assets/images/editorial-banner.jpg'
import { Container } from '../common/Container'
import { InteractiveFurnitureImage } from '../home/InteractiveFurnitureImage'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function AboutHero() {
  return (
    <section className="relative flex min-h-[520px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[580px] lg:min-h-[660px]">
      <div className="absolute inset-0">
        <InteractiveFurnitureImage
          imageId="about-hero"
          image={heroImage}
          alt="Warm minimalist interior featuring natural walnut trim, woven rug, and serene daylight"
          cardMode="overlay"
          showHint
          scrimStyle="linear-gradient(180deg, rgba(41,37,31,0.48) 0%, rgba(41,37,31,0.58) 60%, rgba(41,37,31,0.72) 100%)"
        />
      </div>

      <Container className="pointer-events-none relative z-20 py-24 text-center">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EDITORIAL_EASE }}
          className="font-sans text-[11px] font-medium uppercase tracking-[0.3em] text-beige"
        >
          Our Philosophy
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: EDITORIAL_EASE }}
          className="mx-auto mt-5 max-w-4xl font-serif text-[2.85rem] font-normal leading-[1.06] tracking-[-0.01em] text-cream sm:text-[3.85rem] lg:text-[4.65rem]"
        >
          Creating Spaces That Feel Like Home.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.34, ease: EDITORIAL_EASE }}
          className="mx-auto mt-6 max-w-xl font-sans text-[15px] leading-[1.8] text-cream/88 sm:text-[16px]"
        >
          At AUREVA, we believe furniture is more than what fills a room. It is
          what gives a space its character, comfort and soul.
        </motion.p>
      </Container>
    </section>
  )
}
