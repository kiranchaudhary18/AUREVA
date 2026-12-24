import sideboardImage from '../../assets/images/prod-elara-sideboard.jpg'
import { AnimatedSection, RevealImage } from '../common/AnimatedSection'
import { Container } from '../common/Container'

export function CraftsmanshipIntro() {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-32">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* Left: Detailed Furniture Photograph */}
          <div className="lg:col-span-6">
            <RevealImage
              src={sideboardImage}
              alt="Close-up fluted walnut sideboard doors with subtle brushed brass pulls"
              className="aspect-square w-full bg-white"
            />
          </div>

          {/* Right: Editorial Copy */}
          <AnimatedSection delay={0.1} className="lg:col-span-6 lg:pl-6">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
              Our Approach
            </p>

            <h2 className="mt-4 font-serif text-[2.35rem] font-normal leading-[1.1] tracking-[-0.01em] text-charcoal sm:text-[3rem] lg:text-[3.4rem]">
              Beauty Is Found in the Details.
            </h2>

            <div className="mt-6 max-w-lg space-y-5 font-sans text-[15px] leading-[1.85] text-charcoal/76">
              <p>
                Good furniture reveals its quality quietly. It is noticed in the
                calm proportion of a silhouette, the softness of a rounded edge,
                and the way natural textures catch the changing light across a
                room.
              </p>
              <p>
                Our design perspective balances visual restraint with genuine
                everyday ease. By focusing on honest materials, considerate
                dimensions, and composed finishes, each piece feels grounded and
                effortless within real homes.
              </p>
            </div>

            <div className="mt-9 border-t border-charcoal/12 pt-6">
              <p className="font-serif text-xl italic text-deep-walnut">
                &ldquo;Designed for the way you live.&rdquo;
              </p>
            </div>
          </AnimatedSection>
        </div>
      </Container>
    </section>
  )
}
