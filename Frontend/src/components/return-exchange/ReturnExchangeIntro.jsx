import introImage from '../../assets/images/cat-living.jpg'
import { AnimatedSection, RevealImage } from '../common/AnimatedSection'
import { Container } from '../common/Container'

export function ReturnExchangeIntro() {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <AnimatedSection className="lg:col-span-6">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
              Our Commitment
            </p>
            <h2 className="mt-3 font-serif text-[2.2rem] font-normal leading-[1.12] tracking-[-0.01em] text-charcoal sm:text-[2.7rem] lg:text-[3.1rem]">
              A Comfortable Experience, Beyond Delivery.
            </h2>
            <p className="mt-6 font-sans text-[15px] leading-[1.85] text-charcoal/76">
              Choosing furniture for your home is a considered decision, and we
              believe post-purchase care should feel just as calm and
              transparent. Whether you have a question after delivery or need to
              inquire about a return or exchange, our aim is to keep the process
              clear and easy to navigate.
            </p>
            <p className="mt-4 font-sans text-[14.5px] leading-[1.85] text-charcoal/72">
              Specific eligibility terms, fees, and timelines are not finalized
              in this storefront preview. Whenever you need clarity for a
              particular order, our support team is ready to confirm the details
              that apply to your purchase.
            </p>
          </AnimatedSection>

          <div className="lg:col-span-6">
            <RevealImage
              src={introImage}
              alt="Sunlit living room styled with cream upholstered sofa, walnut coffee table, and natural wood accents"
              className="aspect-[4/3] w-full bg-beige"
              delay={0.08}
            />
          </div>
        </div>
      </Container>
    </section>
  )
}
