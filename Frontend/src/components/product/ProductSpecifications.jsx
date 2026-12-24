import { motion } from 'framer-motion'
import { Armchair, Award, Compass, Gem } from 'lucide-react'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const HIGHLIGHTS = [
  {
    icon: Gem,
    title: 'Premium Materials',
    description: 'Responsibly sourced solid walnut, natural stone, and tailored upholstery.',
  },
  {
    icon: Award,
    title: 'Thoughtful Craftsmanship',
    description: 'Refined joinery and hand-rubbed finishes inspected in our atelier.',
  },
  {
    icon: Armchair,
    title: 'Designed for Comfort',
    description: 'Ergonomic proportions engineered for calm, effortless daily living.',
  },
  {
    icon: Compass,
    title: 'Timeless Aesthetics',
    description: 'Restrained silhouettes composed to endure across shifting trends.',
  },
]

export function ProductSpecifications() {
  return (
    <section className="border-t border-charcoal/10 bg-beige/40 py-16 sm:py-20">
      <Container>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.07,
                  ease: EDITORIAL_EASE,
                }}
                className="flex items-start gap-4"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
                  <Icon className="h-5 w-5" strokeWidth={1.3} />
                </div>
                <div>
                  <h3 className="font-serif text-[1.35rem] font-normal text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 font-sans text-[13px] leading-relaxed text-charcoal/72">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
