import { Compass, Layers, Sparkles } from 'lucide-react'
import experienceImage from '../../assets/images/inspiration-living.jpg'
import { AnimatedSection, RevealImage } from '../common/AnimatedSection'
import { Container } from '../common/Container'

const EXPERIENCE_HIGHLIGHTS = [
  { icon: Layers, label: 'Explore Materials' },
  { icon: Sparkles, label: 'Discover Finishes' },
  { icon: Compass, label: 'Find Your Style' },
]

export function ShowroomExperience() {
  return (
    <section
      id="showroom-experience"
      className="scroll-mt-20 bg-cream py-20 sm:py-24 lg:py-32"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* Left: Large Interior Image */}
          <div className="lg:col-span-6">
            <RevealImage
              src={experienceImage}
              alt="Serene architectural interior framed through a plaster archway"
              className="aspect-[4/5] w-full bg-beige"
            />
          </div>

          {/* Right: Editorial Copy & Highlights */}
          <AnimatedSection delay={0.1} className="lg:col-span-6 lg:pl-6">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
              More Than A Visit
            </p>

            <h2 className="mt-4 font-serif text-[2.35rem] font-normal leading-[1.1] tracking-[-0.01em] text-charcoal sm:text-[3rem] lg:text-[3.4rem]">
              See It. Feel It. Experience It.
            </h2>

            <p className="mt-6 max-w-lg font-sans text-[15px] leading-[1.85] text-charcoal/76">
              Some details are best discovered in person. Explore furniture
              proportions, material textures, finishes and thoughtful design
              details in an inspiring environment.
            </p>

            <p className="mt-4 max-w-lg font-sans text-[12px] italic text-charcoal/56">
              Concept preview &mdash; physical viewing spaces are not yet open;
              location announcements will be shared here when confirmed.
            </p>

            <div className="mt-9 grid max-w-lg grid-cols-1 gap-4 border-t border-charcoal/12 pt-7 sm:grid-cols-3">
              {EXPERIENCE_HIGHLIGHTS.map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.label} className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-walnut/35 bg-beige/40 text-deep-walnut">
                      <Icon className="h-4 w-4" strokeWidth={1.35} />
                    </div>
                    <span className="font-sans text-[12px] font-medium text-charcoal">
                      {item.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </AnimatedSection>
        </div>
      </Container>
    </section>
  )
}
