import { Bell, Package, Truck } from 'lucide-react'
import { SHIPPING_OVERVIEW_ITEMS } from '../../data/shippingInfo'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const ICON_MAP = {
  package: Package,
  truck: Truck,
  bell: Bell,
}

export function ShippingOverview() {
  return (
    <section
      id="shipping-overview"
      className="scroll-mt-24 bg-cream py-20 sm:py-24 lg:py-28"
    >
      <Container>
        <SectionHeading
          eyebrow="Overview"
          title="Shipping, Made Simple."
          description="We want your furniture shopping experience to feel as thoughtful as the pieces you choose. Explore the delivery information below before placing your order."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3 lg:mt-16 lg:gap-10">
          {SHIPPING_OVERVIEW_ITEMS.map((item, index) => {
            const Icon = ICON_MAP[item.iconKey] || Package
            return (
              <AnimatedSection key={item.id} delay={index * 0.08} className="h-full">
                <article className="flex h-full flex-col border border-charcoal/10 bg-cream/60 p-8 transition-colors duration-300 hover:border-walnut/45 sm:p-9">
                  <span className="inline-flex h-11 w-11 items-center justify-center border border-walnut/30 text-deep-walnut">
                    <Icon className="h-5 w-5" strokeWidth={1.4} />
                  </span>

                  <h3 className="mt-6 font-serif text-[1.7rem] font-normal leading-snug text-charcoal">
                    {item.title}
                  </h3>

                  <p className="mt-3 font-sans text-[14.5px] leading-[1.82] text-charcoal/74">
                    {item.description}
                  </p>
                </article>
              </AnimatedSection>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
