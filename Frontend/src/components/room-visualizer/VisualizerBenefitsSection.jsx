import { motion } from 'framer-motion'
import { Compass, Eye, Heart } from 'lucide-react'
import { VISUALIZER_BENEFITS } from '../../data/roomVisualizerData'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const ICON_MAP = {
  eye: Eye,
  compass: Compass,
  heart: Heart,
}

export function VisualizerBenefitsSection() {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Why AUREVA Studio"
          title="Design With Confidence"
          description="Thoughtful tools designed to make choosing lasting furniture feel calm and assured."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-3 lg:mt-16 lg:gap-8">
          {VISUALIZER_BENEFITS.map((benefit, index) => {
            const Icon = ICON_MAP[benefit.icon] || Eye
            return (
              <motion.article
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.65,
                  delay: index * 0.08,
                  ease: EDITORIAL_EASE,
                }}
                className="flex h-full flex-col border border-charcoal/10 bg-beige/22 p-8 sm:p-10"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
                    <Icon className="h-5 w-5" strokeWidth={1.35} />
                  </div>
                  <span className="font-sans text-[11px] tracking-[0.22em] text-walnut">
                    {benefit.number}
                  </span>
                </div>

                <h3 className="mt-8 font-serif text-[1.7rem] font-normal leading-snug text-charcoal">
                  {benefit.title}
                </h3>
                <p className="mt-3 font-sans text-[14px] leading-[1.78] text-charcoal/74">
                  {benefit.description}
                </p>
              </motion.article>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
