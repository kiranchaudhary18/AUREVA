import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ClipboardCheck,
  Home,
  Ruler,
  ShieldAlert,
} from 'lucide-react'
import {
  DELIVERY_PREPARATION_ITEMS,
  IMPORTANT_DELIVERY_NOTES,
} from '../../data/shippingInfo'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const ICON_MAP = {
  clipboard: ClipboardCheck,
  home: Home,
  ruler: Ruler,
  shield: ShieldAlert,
}

export function FurnitureDeliveryInfo() {
  return (
    <section className="border-t border-charcoal/10 bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Guidance"
          title="Preparing for Your Delivery"
          description="A few thoughtful steps help ensure a smooth arrival for both smaller pieces and larger statement furniture."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:mt-16 lg:gap-10">
          {DELIVERY_PREPARATION_ITEMS.map((item, index) => {
            const Icon = ICON_MAP[item.iconKey] || ClipboardCheck
            return (
              <AnimatedSection key={item.id} delay={index * 0.06} className="h-full">
                <article className="flex h-full flex-col border border-charcoal/10 bg-cream/60 p-8 sm:p-9">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-walnut/30 text-deep-walnut">
                      <Icon className="h-4.5 w-4.5" strokeWidth={1.4} />
                    </span>
                    <h3 className="font-serif text-[1.65rem] font-normal leading-snug text-charcoal">
                      {item.title}
                    </h3>
                  </div>

                  <ul className="mt-6 space-y-3 border-t border-charcoal/10 pt-5">
                    {item.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-3 font-sans text-[14px] leading-[1.78] text-charcoal/76"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-walnut"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  {item.id === 'damaged' && (
                    <div className="mt-auto pt-6">
                      <Link
                        to="/contact"
                        className="group link-editorial gap-2 pb-1 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:text-deep-walnut"
                      >
                        <span>Contact Support</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                          strokeWidth={1.5}
                        />
                      </Link>
                    </div>
                  )}
                </article>
              </AnimatedSection>
            )
          })}
        </div>

        {/* Important Delivery Information */}
        <AnimatedSection delay={0.12} className="mt-16 border-t border-charcoal/12 pt-16 lg:mt-20 lg:pt-20">
          <div className="max-w-2xl">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
              Good to Know
            </p>
            <h3 className="mt-3 font-serif text-[2rem] font-normal leading-[1.15] text-charcoal sm:text-[2.45rem]">
              Important Delivery Information
            </h3>
            <p className="mt-3 font-sans text-[14.5px] leading-[1.8] text-charcoal/72">
              Please review these general guidelines before placing your order.
              Where specific terms depend on your destination or piece, our
              support team will be happy to clarify.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
            {IMPORTANT_DELIVERY_NOTES.map((note) => (
              <div
                key={note.id}
                className="border-t border-charcoal/14 pt-5"
              >
                <h4 className="font-serif text-[1.35rem] font-normal leading-snug text-charcoal">
                  {note.title}
                </h4>
                <p className="mt-2.5 font-sans text-[13.5px] leading-[1.78] text-charcoal/72">
                  {note.description}
                </p>
              </div>
            ))}
          </div>
        </AnimatedSection>
      </Container>
    </section>
  )
}
