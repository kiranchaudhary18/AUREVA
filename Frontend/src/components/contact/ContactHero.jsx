import { motion } from 'framer-motion'
import heroImage from '../../assets/images/shop-hero.jpg'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function ContactHero() {
  return (
    <section className="relative flex min-h-[380px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[430px] lg:min-h-[480px]">
      <motion.img
        src={heroImage}
        alt="Sunlit neutral interior with cream seating, natural wood table, and warm architectural light"
        initial={{ scale: 1.06, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.15, ease: EDITORIAL_EASE }}
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(41,37,31,0.52) 0%, rgba(41,37,31,0.62) 60%, rgba(41,37,31,0.74) 100%)',
        }}
      />

      <Container className="relative z-10 py-20 text-center sm:py-24">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: EDITORIAL_EASE }}
          className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-beige"
        >
          We Would Love To Hear From You
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.18, ease: EDITORIAL_EASE }}
          className="mx-auto mt-4 max-w-3xl font-serif text-[2.65rem] font-normal leading-[1.08] text-cream sm:text-[3.6rem] lg:text-[4.25rem]"
        >
          Let&apos;s Start a Conversation.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: EDITORIAL_EASE }}
          className="mx-auto mt-5 max-w-xl font-sans text-[14.5px] leading-[1.8] text-cream/88 sm:text-[15.5px]"
        >
          Whether you have a question about a piece, need design guidance or
          simply want to say hello, we&apos;re here to help.
        </motion.p>
      </Container>
    </section>
  )
}
