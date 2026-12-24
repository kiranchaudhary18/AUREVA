import { Link } from 'react-router-dom'
import { ArrowRight, MapPin } from 'lucide-react'
import coverageImage from '../../assets/images/brand-intro.jpg'
import { AnimatedSection, RevealImage } from '../common/AnimatedSection'
import { Container } from '../common/Container'

export function DeliveryCoverage() {
  return (
    <section className="border-t border-charcoal/10 bg-beige/28 py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <RevealImage
              src={coverageImage}
              alt="Calm minimalist living room interior with natural oak wood and warm neutral textures"
              className="aspect-[4/3] w-full bg-beige"
            />
          </div>

          <AnimatedSection className="lg:col-span-6" delay={0.1}>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
              Service Area
            </p>
            <h2 className="mt-3 font-serif text-[2.15rem] font-normal leading-[1.12] tracking-[-0.01em] text-charcoal sm:text-[2.65rem] lg:text-[3rem]">
              Where We Deliver
            </h2>
            <p className="mt-5 font-sans text-[15px] leading-[1.82] text-charcoal/76">
              Delivery availability and applicable services may vary depending
              on the destination and product.
            </p>
            <p className="mt-4 font-sans text-[14.5px] leading-[1.82] text-charcoal/72">
              Please review the delivery options presented during checkout to
              confirm available methods for your order. If you have a question
              about shipping to a specific city or PIN code, our team will be
              glad to assist you directly before you place an order.
            </p>

            <div className="mt-7 flex items-start gap-3.5 border border-charcoal/12 bg-cream/85 p-5">
              <MapPin
                className="mt-0.5 h-4.5 w-4.5 shrink-0 text-walnut"
                strokeWidth={1.5}
              />
              <p className="font-sans text-[13.5px] leading-relaxed text-charcoal/76">
                An automated PIN code availability checker is not currently
                offered on this storefront. Reach out to our team if you would
                like to verify destination suitability prior to ordering.
              </p>
            </div>

            <div className="mt-8">
              <Link
                to="/contact"
                className="group link-editorial gap-2.5 pb-1 font-sans text-[11.5px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:text-deep-walnut"
              >
                <span>Inquire About Your Location</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </Container>
    </section>
  )
}
