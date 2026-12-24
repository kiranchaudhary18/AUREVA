import detailImage from '../../assets/images/brand-intro.jpg'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { InteractiveFurnitureImage } from '../home/InteractiveFurnitureImage'

const DETAILS = [
  {
    label: 'Materials',
    text: 'Warm natural timber, tactile linen weaves, bouclé, and honest stone tones chosen for visual calm and daily touch.',
  },
  {
    label: 'Proportions',
    text: 'Balanced heights, generous seating depths, and clean negative space that let rooms breathe effortlessly.',
  },
  {
    label: 'Finishes',
    text: 'Soft matte surfaces and subtle grain expressions that mellow gracefully under changing natural light.',
  },
  {
    label: 'Function',
    text: 'Practical storage, supportive ergonomics, and adaptable forms shaped around real residential living.',
  },
]

export function DesignApproach() {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-32">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* Text Column (Left on Desktop) */}
          <AnimatedSection className="order-2 lg:order-1 lg:col-span-6 lg:pr-6">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
              Design Approach
            </p>
            <h2 className="mt-4 font-serif text-[2.35rem] font-normal leading-[1.1] tracking-[-0.01em] text-charcoal sm:text-[3rem] lg:text-[3.4rem]">
              Beauty in Every Detail.
            </h2>
            <p className="mt-5 max-w-lg font-sans text-[15px] leading-[1.82] text-charcoal/76">
              Quiet sophistication lives in decisions that are often felt before
              they are noticed: the softness of an armrest curve, the warmth of
              a matte timber surface, and the calm harmony between form and
              function.
            </p>

            <dl className="mt-9 grid grid-cols-1 gap-x-8 gap-y-6 border-t border-charcoal/12 pt-8 sm:grid-cols-2">
              {DETAILS.map((item) => (
                <div key={item.label}>
                  <dt className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-deep-walnut">
                    {item.label}
                  </dt>
                  <dd className="mt-2 font-sans text-[13.5px] leading-relaxed text-charcoal/72">
                    {item.text}
                  </dd>
                </div>
              ))}
            </dl>
          </AnimatedSection>

          {/* Interactive Editorial Image (Right on Desktop) */}
          <AnimatedSection delay={0.08} className="order-1 lg:order-2 lg:col-span-6">
            <div className="aspect-[4/5] w-full overflow-hidden bg-beige">
              <InteractiveFurnitureImage
                imageId="about-design"
                image={detailImage}
                alt="Minimalist raw oak table styled with calm editorial books, ceramic planter, and warm brass vessel"
                lazy
                cardMode="compact"
                showHint
              />
            </div>
          </AnimatedSection>
        </div>
      </Container>
    </section>
  )
}
