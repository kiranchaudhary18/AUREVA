import { motion } from 'framer-motion'
import { DELIVERY_TIMELINE_STEPS } from '../../data/shippingInfo'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function DeliveryTimeline() {
  return (
    <section className="border-y border-charcoal/10 bg-beige/40 py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="The Journey"
          title="What Happens After You Order?"
          description="An overview of how an order moves from confirmation to arrival."
          align="center"
        />

        <div className="relative mt-14 lg:mt-16">
          {/* Connecting hairline on desktop */}
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-[23px] hidden h-px bg-charcoal/15 lg:block"
          />

          <ol className="relative grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {DELIVERY_TIMELINE_STEPS.map((item, index) => (
              <motion.li
                key={item.step}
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
                {/* Vertical connector on mobile */}
                {index < DELIVERY_TIMELINE_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[-2.5rem] left-[23px] top-[48px] w-px bg-charcoal/15 md:hidden"
                  />
                )}

                <span className="relative z-10 inline-flex h-12 w-12 shrink-0 items-center justify-center border border-walnut/50 bg-cream font-serif text-[1.1rem] tracking-[0.06em] text-deep-walnut">
                  {item.step}
                </span>

                <div className="lg:mt-6">
                  <h3 className="font-serif text-[1.55rem] font-normal leading-snug text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2 font-sans text-[14px] leading-[1.75] text-charcoal/74 lg:mx-auto lg:max-w-[230px]">
                    {item.description}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>

        <p className="mx-auto mt-12 max-w-2xl border-t border-charcoal/10 pt-6 text-center font-sans text-[12.5px] leading-relaxed text-charcoal/62">
          Note: This timeline illustrates the general order journey and is not a
          guarantee of specific processing, dispatch, or delivery timings.
        </p>
      </Container>
    </section>
  )
}
