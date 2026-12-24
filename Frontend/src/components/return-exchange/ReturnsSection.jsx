import {
  CalendarClock,
  ClipboardCheck,
  Mail,
  MessageSquare,
  PackageCheck,
} from 'lucide-react'
import { RETURNS_BLOCKS } from '../../data/returnExchangeInfo'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const ICON_MAP = {
  calendar: CalendarClock,
  mail: Mail,
  package: PackageCheck,
  clipboard: ClipboardCheck,
  message: MessageSquare,
}

export function ReturnsSection() {
  return (
    <section className="border-t border-charcoal/10 bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Return Policy"
          title="Returns"
          description="Clear, straightforward guidance on how return inquiries are handled. Please reach out to confirm the exact terms that apply to your order."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {RETURNS_BLOCKS.map((item, index) => {
            const Icon = ICON_MAP[item.iconKey] || PackageCheck
            return (
              <AnimatedSection
                key={item.id}
                delay={index * 0.06}
                className={`h-full ${
                  index === RETURNS_BLOCKS.length - 1 ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <article className="flex h-full flex-col border border-charcoal/10 bg-cream/60 p-8 transition-colors duration-300 hover:border-walnut/45">
                  <span className="inline-flex h-11 w-11 items-center justify-center border border-walnut/30 text-deep-walnut">
                    <Icon className="h-5 w-5" strokeWidth={1.4} />
                  </span>
                  <h3 className="mt-6 font-serif text-[1.55rem] font-normal leading-snug text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-3 font-sans text-[14px] leading-[1.82] text-charcoal/74">
                    {item.description}
                  </p>
                </article>
              </AnimatedSection>
            )
          })}

          <AnimatedSection delay={0.3} className="h-full md:col-span-2 lg:col-span-1">
            <aside className="flex h-full flex-col justify-center border border-walnut/30 bg-beige/35 p-8">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-deep-walnut">
                Important Note
              </p>
              <p className="mt-4 font-serif text-[1.45rem] font-normal leading-snug text-charcoal">
                Policy Details Confirmed by Support
              </p>
              <p className="mt-3 font-sans text-[14px] leading-[1.8] text-charcoal/76">
                Specific return windows, restocking or pickup fees, return
                shipping charges, and refund timelines are not currently
                finalized on this site. Please contact our support team to
                confirm return eligibility and applicable conditions for your
                order.
              </p>
            </aside>
          </AnimatedSection>
        </div>
      </Container>
    </section>
  )
}
