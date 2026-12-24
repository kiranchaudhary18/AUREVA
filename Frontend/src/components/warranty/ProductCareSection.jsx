import { Feather, Sofa, Sparkles, Trees, Wrench } from 'lucide-react'
import { PRODUCT_CARE_TIPS } from '../../data/warrantyInfo'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const ICON_MAP = {
  trees: Trees,
  sofa: Sofa,
  feather: Feather,
  wrench: Wrench,
  sparkles: Sparkles,
}

export function ProductCareSection() {
  return (
    <section className="border-b border-charcoal/10 bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Material Care"
          title="Care for What You Love."
          description="Simple, everyday care helps preserve the look and feel of your furniture. Always follow the product-specific care instructions supplied with your piece."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {PRODUCT_CARE_TIPS.map((item, index) => {
            const Icon = ICON_MAP[item.iconKey] || Sparkles
            return (
              <AnimatedSection
                key={item.id}
                delay={index * 0.06}
                className={`h-full ${
                  index === PRODUCT_CARE_TIPS.length - 1
                    ? 'md:col-span-2 lg:col-span-1'
                    : ''
                }`}
              >
                <article className="flex h-full flex-col border border-charcoal/10 bg-cream/60 p-8 transition-colors duration-300 hover:border-walnut/45">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-walnut/30 text-deep-walnut">
                      <Icon className="h-4.5 w-4.5" strokeWidth={1.4} />
                    </span>
                    <h3 className="font-serif text-[1.55rem] font-normal leading-snug text-charcoal">
                      {item.title}
                    </h3>
                  </div>

                  <ul className="mt-6 space-y-3 border-t border-charcoal/10 pt-5">
                    {item.tips.map((tip) => (
                      <li
                        key={tip}
                        className="flex items-start gap-3 font-sans text-[13.5px] leading-[1.78] text-charcoal/76"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-walnut"
                        />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </AnimatedSection>
            )
          })}

          <AnimatedSection delay={0.3} className="h-full md:col-span-2 lg:col-span-1">
            <aside className="flex h-full flex-col justify-center border border-walnut/30 bg-beige/35 p-8">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-deep-walnut">
                Care Reminder
              </p>
              <p className="mt-4 font-serif text-[1.5rem] font-normal leading-snug text-charcoal">
                Gentle Care First
              </p>
              <p className="mt-3 font-sans text-[14px] leading-[1.82] text-charcoal/76">
                Avoid harsh chemicals, bleach, or abrasive pads unless expressly
                recommended in your product&apos;s care guide. When in doubt
                about cleaning a particular finish or upholstery, test gently or
                contact our team first.
              </p>
            </aside>
          </AnimatedSection>
        </div>
      </Container>
    </section>
  )
}
