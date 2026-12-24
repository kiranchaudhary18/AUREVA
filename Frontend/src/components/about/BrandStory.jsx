import storyImage from '../../assets/images/inspiration-living.jpg'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { InteractiveFurnitureImage } from '../home/InteractiveFurnitureImage'

export function BrandStory() {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-32">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* Left: Interactive Editorial Photography */}
          <AnimatedSection className="lg:col-span-6">
            <div className="aspect-[4/5] w-full overflow-hidden bg-beige">
              <InteractiveFurnitureImage
                imageId="about-story"
                image={storyImage}
                alt="Plaster archway opening into a calm beige and walnut living room"
                lazy
                cardMode="compact"
                showHint
              />
            </div>
          </AnimatedSection>

          {/* Right: Editorial Copy */}
          <AnimatedSection delay={0.12} className="lg:col-span-6 lg:pl-6">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
              Our Story
            </p>

            <h2 className="mt-4 font-serif text-[2.35rem] font-normal leading-[1.1] tracking-[-0.01em] text-charcoal sm:text-[3rem] lg:text-[3.4rem]">
              Designed With Intention. Made for Living.
            </h2>

            <div className="mt-6 max-w-lg space-y-5 font-sans text-[15px] leading-[1.85] text-charcoal/78">
              <p>
                AUREVA began with a simple observation: the spaces we return to
                each day shape how we rest, gather, and feel. Too often, homes
                are filled with pieces designed to catch attention rather than
                to offer calm.
              </p>
              <p>
                Our perspective favors quiet restraint. Every silhouette is
                chosen for how effortlessly it balances warmth and clarity
                &mdash; uniting honest natural textures, balanced proportions,
                and timeless aesthetics that grow more meaningful with daily
                use.
              </p>
              <p>
                From sunlit living rooms to restorative bedrooms and shared
                dining tables, we curate furniture for the way you truly live.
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
