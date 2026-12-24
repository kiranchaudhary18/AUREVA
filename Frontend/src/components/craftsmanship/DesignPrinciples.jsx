import { motion } from 'framer-motion'
import { Compass, Feather, Layers, Sparkles } from 'lucide-react'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const PRINCIPLES = [
  {
    number: '01',
    icon: Compass,
    title: 'Thoughtful Design',
    description:
      'Every piece begins with a clear purpose, balancing beauty with everyday functionality.',
  },
  {
    number: '02',
    icon: Layers,
    title: 'Material Appreciation',
    description:
      'We value the natural character, texture and personality of materials.',
  },
  {
    number: '03',
    icon: Sparkles,
    title: 'Attention to Detail',
    description:
      'Proportions, finishes and small details come together to shape a considered design.',
  },
  {
    number: '04',
    icon: Feather,
    title: 'Timeless Appeal',
    description:
      'We believe beautiful furniture should feel relevant beyond temporary trends.',
  },
]

export function DesignPrinciples() {
  return (
    <section className="border-y border-charcoal/10 bg-beige/35 py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Our Philosophy"
          title="Principles Behind Every Design."
          description="Four quiet values shaping how we curate furniture for contemporary living."
        />

        <div className="mt-14 divide-y divide-charcoal/12 border-y border-charcoal/12 lg:mt-16">
          {PRINCIPLES.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.06,
                  ease: EDITORIAL_EASE,
                }}
                className="grid grid-cols-1 items-center gap-6 py-8 md:grid-cols-12 md:py-10"
              >
                <div className="flex items-center gap-5 md:col-span-5">
                  <span className="font-sans text-[11px] tracking-[0.22em] text-walnut">
                    {item.number}
                  </span>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.3} />
                  </div>
                  <h3 className="font-serif text-[1.75rem] font-normal text-charcoal sm:text-[2rem]">
                    {item.title}
                  </h3>
                </div>

                <p className="font-sans text-[14.5px] leading-[1.8] text-charcoal/76 md:col-span-7 md:pl-6">
                  {item.description}
                </p>
              </motion.div>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
