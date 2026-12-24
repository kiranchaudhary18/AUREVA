import { motion } from 'framer-motion'
import { Award, Compass, Gem, HeartHandshake } from 'lucide-react'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const BENEFITS = [
  {
    icon: Award,
    title: 'Thoughtful Craftsmanship',
    description:
      'Every joint, curve, and surface is carefully finished by seasoned artisans with an obsessive respect for detail.',
  },
  {
    icon: Compass,
    title: 'Timeless Design',
    description:
      'We bypass fleeting seasonal trends in favor of calm architectural silhouettes meant to endure for decades.',
  },
  {
    icon: Gem,
    title: 'Quality Materials',
    description:
      'Solid FSC-certified walnut, honed Roman travertine, natural linens, and bouclé selected for touch and longevity.',
  },
  {
    icon: HeartHandshake,
    title: 'Customer First',
    description:
      'From material consultations to white-glove in-room placement, our specialists guide every step of your experience.',
  },
]

export function BenefitsSection() {
  return (
    <section className="border-y border-charcoal/10 bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="The Aureva Standard"
          title="Why Choose AUREVA"
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {BENEFITS.map((benefit, index) => {
            const Icon = benefit.icon
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.65,
                  delay: index * 0.08,
                  ease: EDITORIAL_EASE,
                }}
                className="flex flex-col items-center text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center border border-walnut/35 bg-beige/40 text-deep-walnut">
                  <Icon className="h-6 w-6" strokeWidth={1.3} />
                </div>
                <h3 className="mt-6 font-serif text-[1.45rem] font-normal text-charcoal">
                  {benefit.title}
                </h3>
                <p className="mt-3 max-w-[260px] font-sans text-[13.5px] leading-relaxed text-charcoal/72">
                  {benefit.description}
                </p>
              </motion.div>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
