import { motion } from 'framer-motion'
import { CheckCircle2, Mail, Search, Sparkles } from 'lucide-react'
import { PROCESS_TIMELINE_STEPS } from '../../data/returnExchangeInfo'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const ICON_MAP = {
  mail: Mail,
  search: Search,
  check: CheckCircle2,
  sparkles: Sparkles,
}

export function ProcessTimeline() {
  return (
    <section className="border-b border-charcoal/10 bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Step by Step"
          title="How the Process Works"
          description="A simple overview of how return and exchange inquiries move from initial message to resolution."
          align="center"
        />

        <div className="relative mt-14 lg:mt-16">
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-[27px] hidden h-px bg-charcoal/15 lg:block"
          />

          <ol className="relative grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {PROCESS_TIMELINE_STEPS.map((item, index) => {
              const Icon = ICON_MAP[item.iconKey] || Mail
              return (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.65,
                    delay: index * 0.09,
                    ease: EDITORIAL_EASE,
                  }}
                  className="relative flex flex-row gap-5 lg:flex-col lg:items-center lg:gap-0 lg:text-center"
                >
                  {index < PROCESS_TIMELINE_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[-2.5rem] left-[27px] top-[56px] w-px bg-charcoal/15 md:hidden"
                    />
                  )}

                  <span className="relative z-10 inline-flex h-14 w-14 shrink-0 items-center justify-center border border-walnut/50 bg-cream text-deep-walnut">
                    <Icon className="h-5 w-5" strokeWidth={1.4} />
                  </span>

                  <div className="lg:mt-6">
                    <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                      Step {item.step}
                    </p>
                    <h3 className="mt-1.5 font-serif text-[1.55rem] font-normal leading-snug text-charcoal">
                      {item.title}
                    </h3>
                    <p className="mt-2 font-sans text-[14px] leading-[1.75] text-charcoal/74 lg:mx-auto lg:max-w-[220px]">
                      {item.description}
                    </p>
                  </div>
                </motion.li>
              )
            })}
          </ol>
        </div>

        <p className="mx-auto mt-12 max-w-2xl border-t border-charcoal/10 pt-6 text-center font-sans text-[12.5px] leading-relaxed text-charcoal/62">
          Note: This is a general process overview and does not represent a
          guaranteed approval outcome or fixed resolution timeline.
        </p>
      </Container>
    </section>
  )
}
