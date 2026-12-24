import { Layers, Sparkles, Trees, Wrench } from 'lucide-react'
import { WARRANTY_COVERAGE_ITEMS } from '../../data/warrantyInfo'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const ICON_MAP = {
  layers: Layers,
  trees: Trees,
  sparkles: Sparkles,
  wrench: Wrench,
}

export function WarrantyCoverage() {
  return (
    <section className="border-t border-charcoal/10 bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Coverage Overview"
          title="Understanding Your Warranty"
          description="Actual warranty coverage depends on the individual product and its confirmed warranty terms."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:mt-16">
          {WARRANTY_COVERAGE_ITEMS.map((item, index) => {
            const Icon = ICON_MAP[item.iconKey] || Layers
            return (
              <AnimatedSection key={item.id} delay={index * 0.07} className="h-full">
                <article className="flex h-full flex-col border border-charcoal/10 bg-cream/60 p-8 transition-colors duration-300 hover:border-walnut/45 sm:p-9">
                  <span className="inline-flex h-11 w-11 items-center justify-center border border-walnut/30 text-deep-walnut">
                    <Icon className="h-5 w-5" strokeWidth={1.4} />
                  </span>
                  <h3 className="mt-6 font-serif text-[1.6rem] font-normal leading-snug text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-3 font-sans text-[14px] leading-[1.82] text-charcoal/74">
                    {item.description}
                  </p>
                </article>
              </AnimatedSection>
            )
          })}
        </div>

        <AnimatedSection
          delay={0.18}
          className="mx-auto mt-10 max-w-4xl border border-walnut/30 bg-beige/35 px-6 py-5 text-center sm:px-8"
        >
          <p className="font-sans text-[13.5px] leading-relaxed text-charcoal/78">
            Please check the warranty information provided with your product or
            contact our support team for product-specific details.
          </p>
        </AnimatedSection>
      </Container>
    </section>
  )
}
