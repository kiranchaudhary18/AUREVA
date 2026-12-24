import { motion } from 'framer-motion'
import brandIntro from '../../assets/images/brand-intro.jpg'
import catDining from '../../assets/images/cat-dining.jpg'
import catOffice from '../../assets/images/cat-office.jpg'
import inspirationLiving from '../../assets/images/inspiration-living.jpg'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const STAGES = [
  {
    number: '01',
    title: 'Inspiration',
    description:
      'Finding ideas in architecture, nature and the quiet rhythm of everyday life.',
    image: inspirationLiving,
    alt: 'Plaster archway opening into a sunlit minimalist living room',
  },
  {
    number: '02',
    title: 'Design',
    description:
      'Exploring form, balanced proportion and effortless functionality.',
    image: catOffice,
    alt: 'Minimalist wooden desk workspace balanced with natural daylight',
  },
  {
    number: '03',
    title: 'Details',
    description:
      'Appreciating tactile textures, soft matte finishes and thoughtful touches.',
    image: brandIntro,
    alt: 'Curated raw oak table surface with books and ceramic vessel',
  },
  {
    number: '04',
    title: 'Living',
    description:
      'Bringing furniture together to create calm, meaningful spaces.',
    image: catDining,
    alt: 'Warm timber dining vignette in soft afternoon light',
  },
]

export function DesignJourney() {
  return (
    <section className="border-y border-charcoal/10 bg-beige/35 py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Design Philosophy"
          title="From Thought to Living Space."
          description="A visual perspective on how ideas evolve into calm everyday environments."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-6">
          {STAGES.map((stage, index) => (
            <motion.article
              key={stage.title}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{
                duration: 0.65,
                delay: index * 0.08,
                ease: EDITORIAL_EASE,
              }}
              className="group flex flex-col"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-beige">
                <img
                  src={stage.image}
                  alt={stage.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
              </div>

              <div className="mt-5 border-t border-charcoal/12 pt-4">
                <span className="font-sans text-[10.5px] font-medium tracking-[0.24em] text-walnut">
                  {stage.number}
                </span>
                <h3 className="mt-1.5 font-serif text-[1.65rem] font-normal text-charcoal">
                  {stage.title}
                </h3>
                <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-charcoal/74">
                  {stage.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </Container>
    </section>
  )
}
