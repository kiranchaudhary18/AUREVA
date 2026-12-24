import { motion } from 'framer-motion'
import { Armchair, Compass, Layers, Sparkles } from 'lucide-react'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const HIGHLIGHTS = [
  {
    icon: Layers,
    title: 'Material Discovery',
    description: 'Explore textures, finishes and material details.',
  },
  {
    icon: Sparkles,
    title: 'Design Inspiration',
    description: 'Discover ideas for creating spaces that feel like home.',
  },
  {
    icon: Compass,
    title: 'Personal Guidance',
    description: 'Find furniture that complements your space and preferences.',
  },
  {
    icon: Armchair,
    title: 'Thoughtful Selection',
    description: 'Explore pieces across living, dining, bedroom and workspace.',
  },
]

export function ShowroomHighlights() {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="What To Expect"
          title="A More Personal Way to Discover Furniture."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.07,
                  ease: EDITORIAL_EASE,
                }}
                className="flex h-full flex-col items-center border border-charcoal/10 bg-beige/25 p-8 text-center"
              >
                <div className="flex h-12 w-12 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
                  <Icon className="h-5 w-5" strokeWidth={1.3} />
                </div>
                <h3 className="mt-6 font-serif text-[1.5rem] font-normal text-charcoal">
                  {item.title}
                </h3>
                <p className="mt-3 font-sans text-[13.5px] leading-relaxed text-charcoal/74">
                  {item.description}
                </p>
              </motion.article>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
