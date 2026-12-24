import { WARRANTY_LIMITATIONS } from '../../data/warrantyInfo'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

export function WarrantyLimitations() {
  return (
    <section className="border-y border-charcoal/10 bg-beige/38 py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="General Examples"
              title="Understanding Warranty Limitations"
              description="The points listed here are general examples of conditions that are commonly excluded from furniture warranties, subject to each product's confirmed terms."
              align="left"
            />

            <AnimatedSection
              delay={0.12}
              className="mt-8 border-l border-walnut/50 pl-5"
            >
              <p className="font-sans text-[13.5px] leading-[1.8] text-charcoal/76">
                Please refer to the applicable product warranty terms for
                confirmed coverage and exclusions.
              </p>
            </AnimatedSection>
          </div>

          <div className="lg:col-span-7">
            <div className="divide-y divide-charcoal/12 border-y border-charcoal/12">
              {WARRANTY_LIMITATIONS.map((item, index) => (
                <AnimatedSection key={item.id} delay={index * 0.05}>
                  <article className="flex gap-6 py-7 sm:gap-8">
                    <span className="shrink-0 font-serif text-[1.25rem] tracking-[0.06em] text-walnut">
                      {item.number}
                    </span>
                    <div>
                      <h3 className="font-serif text-[1.5rem] font-normal leading-snug text-charcoal">
                        {item.title}
                      </h3>
                      <p className="mt-2 font-sans text-[14px] leading-[1.8] text-charcoal/74">
                        {item.description}
                      </p>
                    </div>
                  </article>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
