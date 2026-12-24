import { motion } from 'framer-motion'
import { Armchair, ShoppingBag, Sparkles, Upload } from 'lucide-react'
import { HOW_IT_WORKS_STEPS } from '../../data/roomVisualizerData'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const ICON_MAP = {
  upload: Upload,
  armchair: Armchair,
  sparkles: Sparkles,
  bag: ShoppingBag,
}

export function HowItWorksSection() {
  return (
    <section className="border-y border-charcoal/10 bg-beige/38 py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="How It Works"
          title="Four Calm Steps to Your New Room."
          description="From a single photograph to curated pieces ready for your home."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-7">
          {HOW_IT_WORKS_STEPS.map((step, index) => {
            const Icon = ICON_MAP[step.icon] || Sparkles
            return (
              <motion.article
                key={step.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.65,
                  delay: index * 0.07,
                  ease: EDITORIAL_EASE,
                }}
                className="flex h-full flex-col border border-charcoal/10 bg-cream p-7 sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center border border-walnut/35 bg-beige/40 text-deep-walnut">
                    <Icon className="h-5 w-5" strokeWidth={1.35} />
                  </div>
                  <span className="font-sans text-[11px] tracking-[0.22em] text-walnut">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-7 font-serif text-[1.55rem] font-normal leading-snug text-charcoal">
                  {step.title}
                </h3>
                <p className="mt-2.5 font-sans text-[13.5px] leading-[1.75] text-charcoal/74">
                  {step.description}
                </p>
              </motion.article>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
