import detailImage from '../../assets/images/prod-elara-sideboard.jpg'
import { AnimatedSection, RevealImage } from '../common/AnimatedSection'
import { Container } from '../common/Container'

export function WarrantyIntro() {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <AnimatedSection className="lg:col-span-6">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
              Product Care
            </p>
            <h2 className="mt-3 font-serif text-[2.2rem] font-normal leading-[1.12] tracking-[-0.01em] text-charcoal sm:text-[2.7rem] lg:text-[3.1rem]">
              Confidence in Every Detail.
            </h2>
            <p className="mt-6 font-sans text-[15px] leading-[1.85] text-charcoal/76">
              Good furniture is meant to become part of your daily life—quietly
              supporting the routines, conversations, and moments that make a
              space feel like home. Alongside thoughtful materials and
              considered proportions, dependable customer support is central to
              a rewarding furniture experience.
            </p>
            <p className="mt-4 font-sans text-[14.5px] leading-[1.85] text-charcoal/72">
              This page outlines general warranty considerations, care guidance,
              and how to reach our team whenever you need assistance. Exact
              warranty terms vary by product and should always be confirmed
              against the documentation provided with your order or directly
              through support.
            </p>
          </AnimatedSection>

          <div className="lg:col-span-6">
            <RevealImage
              src={detailImage}
              alt="Close-up view of a fluted walnut wood sideboard highlighting warm natural grain and refined finish"
              className="aspect-[4/3] w-full bg-beige"
              delay={0.08}
            />
          </div>
        </div>
      </Container>
    </section>
  )
}
