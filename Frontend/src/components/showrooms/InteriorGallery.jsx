import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import catBedroom from '../../assets/images/cat-bedroom.jpg'
import catDining from '../../assets/images/cat-dining.jpg'
import catLiving from '../../assets/images/cat-living.jpg'
import catOffice from '../../assets/images/cat-office.jpg'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function InteriorGallery() {
  return (
    <section className="border-t border-charcoal/10 bg-beige/30 py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Gallery"
          title="Spaces That Inspire."
          description="Discover how thoughtful furniture and beautiful interiors come together."
          actionLabel="Explore Collections"
          actionTo="/collections"
        />

        {/* Asymmetrical Editorial Gallery */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12 lg:mt-14 lg:gap-7">
          {/* Living Room (Large Left) */}
          <motion.figure
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ duration: 0.68, ease: EDITORIAL_EASE }}
            className="group relative overflow-hidden bg-beige md:col-span-7 md:aspect-[16/12]"
          >
            <img
              src={catLiving}
              alt="Elegant minimalist living room"
              loading="lazy"
              className="aspect-[4/3] h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] md:aspect-auto"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/70 via-charcoal/25 to-transparent p-6 font-serif text-2xl text-cream">
              Living Room
            </figcaption>
          </motion.figure>

          {/* Bedroom (Tall Right) */}
          <motion.figure
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ duration: 0.68, delay: 0.08, ease: EDITORIAL_EASE }}
            className="group relative overflow-hidden bg-beige md:col-span-5 md:aspect-[4/4]"
          >
            <img
              src={catBedroom}
              alt="Minimal bedroom with slatted walnut headboard"
              loading="lazy"
              className="aspect-[4/5] h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] md:aspect-auto"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/70 via-charcoal/25 to-transparent p-6 font-serif text-2xl text-cream">
              Minimal Bedroom
            </figcaption>
          </motion.figure>

          {/* Dining (Left Bottom) */}
          <motion.figure
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ duration: 0.68, delay: 0.12, ease: EDITORIAL_EASE }}
            className="group relative overflow-hidden bg-beige md:col-span-5 md:aspect-[4/4]"
          >
            <img
              src={catDining}
              alt="Contemporary warm timber dining space"
              loading="lazy"
              className="aspect-[4/5] h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] md:aspect-auto"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/70 via-charcoal/25 to-transparent p-6 font-serif text-2xl text-cream">
              Contemporary Dining
            </figcaption>
          </motion.figure>

          {/* Home Office (Large Right Bottom) */}
          <motion.figure
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ duration: 0.68, delay: 0.18, ease: EDITORIAL_EASE }}
            className="group relative overflow-hidden bg-beige md:col-span-7 md:aspect-[16/12]"
          >
            <img
              src={catOffice}
              alt="Premium minimalist home office with solid walnut desk"
              loading="lazy"
              className="aspect-[4/3] h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] md:aspect-auto"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/70 via-charcoal/25 to-transparent p-6 font-serif text-2xl text-cream">
              Home Office
            </figcaption>
          </motion.figure>
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/collections"
            className="group inline-flex items-center gap-3 bg-charcoal px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
          >
            <span>Explore Collections</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>
        </div>
      </Container>
    </section>
  )
}
