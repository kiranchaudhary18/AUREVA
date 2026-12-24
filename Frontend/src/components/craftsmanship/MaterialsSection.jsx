import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import lampImage from '../../assets/images/prod-aura-lamp.jpg'
import tableImage from '../../assets/images/prod-forma-table.jpg'
import chairImage from '../../assets/images/prod-milo-chair.jpg'
import stoneImage from '../../assets/images/prod-siena-console.jpg'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const MATERIALS = [
  {
    number: '01',
    name: 'Natural Wood',
    description:
      'Rich walnut and pale oak grains bring warmth, organic depth, and grounded structure to dining tables, beds, and seating frames.',
    example: 'Featured in Forma Dining Table',
    to: '/product/forma-dining-table',
    image: tableImage,
    alt: 'Sculpted solid walnut dining table showcasing natural wood grain',
  },
  {
    number: '02',
    name: 'Upholstery',
    description:
      'Tactile bouclé weaves and breathable linen blends soften architectural forms and invite quiet, everyday comfort.',
    example: 'Featured in Milo Lounge Chair',
    to: '/product/milo-lounge-chair',
    image: chairImage,
    alt: 'Textured warm camel bouclé upholstered lounge chair',
  },
  {
    number: '03',
    name: 'Metal Finishes',
    description:
      'Understated matte charcoal steel and delicate warm brass accents offer clean structural contrast without visual clutter.',
    example: 'Featured in Aura Floor Lamp',
    to: '/product/aura-floor-lamp',
    image: lampImage,
    alt: 'Minimalist matte charcoal steel floor lamp finish',
  },
  {
    number: '04',
    name: 'Stone & Surface Details',
    description:
      'Honed travertine and calm mineral surfaces celebrate subtle natural veining, anchoring entryways and living rooms with stillness.',
    example: 'Featured in Siena Travertine Console',
    to: '/product/siena-travertine-console',
    image: stoneImage,
    alt: 'Honed warm beige travertine console table with natural stone texture',
  },
]

export function MaterialsSection() {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-32">
      <Container>
        <SectionHeading
          eyebrow="Material Study"
          title="The Beauty of Materials."
          description="Materials shape how furniture looks, feels and lives within a space. These illustrative categories highlight finishes featured across selected pieces."
          align="center"
        />

        <div className="mt-14 space-y-16 lg:mt-20 lg:space-y-24">
          {MATERIALS.map((material, index) => {
            const reversed = index % 2 === 1
            return (
              <motion.article
                key={material.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.72, ease: EDITORIAL_EASE }}
                className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-16"
              >
                <div
                  className={`lg:col-span-6 ${
                    reversed ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <div className="aspect-square overflow-hidden bg-white">
                    <img
                      src={material.image}
                      alt={material.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.04]"
                    />
                  </div>
                </div>

                <div
                  className={`lg:col-span-6 ${
                    reversed ? 'lg:order-1 lg:pr-8' : 'lg:order-2 lg:pl-8'
                  }`}
                >
                  <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
                    Material {material.number}
                  </p>
                  <h3 className="mt-3 font-serif text-[2.25rem] font-normal text-charcoal sm:text-[2.75rem]">
                    {material.name}
                  </h3>
                  <p className="mt-4 max-w-md font-sans text-[15px] leading-[1.82] text-charcoal/76">
                    {material.description}
                  </p>

                  <div className="mt-7 border-t border-charcoal/12 pt-5">
                    <Link
                      to={material.to}
                      className="group inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-deep-walnut transition-colors hover:text-charcoal"
                    >
                      <span>{material.example}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                        strokeWidth={1.5}
                      />
                    </Link>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
