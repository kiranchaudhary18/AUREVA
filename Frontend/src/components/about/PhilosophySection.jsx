import { motion } from 'framer-motion'
import { Armchair, Compass, Sparkles } from 'lucide-react'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const PILLARS = [
  {
    icon: Compass,
    number: '01',
    title: 'Timeless Design',
    description:
      'Furniture designed to complement spaces beyond temporary trends, favoring quiet proportions that endure.',
  },
  {
    icon: Armchair,
    number: '02',
    title: 'Everyday Comfort',
    description:
      'Thoughtful designs that bring ease, warmth, and tactile comfort into the quiet rituals of everyday living.',
  },
  {
    icon: Sparkles,
    number: '03',
    title: 'Thoughtful Details',
    description:
      'A careful focus on natural materials, matte finishes, honest proportions, and the small details felt every day.',
  },
]

export function PhilosophySection() {
  return (
    <section className="border-y border-charcoal/10 bg-beige/40 py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="What Guides Us"
          title="Less, But More Meaningful."
          description="We focus on calm, enduring essentials rather than excess."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-3 lg:mt-16 lg:gap-8">
          {PILLARS.map((pillar, index) => {
            const Icon = pillar.icon
            return (
              <motion.article
                key={pillar.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.68,
                  delay: index * 0.08,
                  ease: EDITORIAL_EASE,
                }}
                className="flex h-full flex-col border border-charcoal/10 bg-cream p-8 sm:p-10"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center border border-walnut/35 bg-beige/40 text-deep-walnut">
                    <Icon className="h-5 w-5" strokeWidth={1.3} />
                  </div>
                  <span className="font-sans text-[11px] tracking-[0.22em] text-walnut">
                    {pillar.number}
                  </span>
                </div>

                <h3 className="mt-8 font-serif text-[1.75rem] font-normal leading-snug text-charcoal">
                  {pillar.title}
                </h3>
                <p className="mt-3 font-sans text-[14px] leading-[1.78] text-charcoal/74">
                  {pillar.description}
                </p>
              </motion.article>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
