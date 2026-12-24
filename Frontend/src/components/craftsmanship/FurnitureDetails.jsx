import { motion } from 'framer-motion'
import sofaDetail from '../../assets/images/prod-arlo-sofa.jpg'
import woodDetail from '../../assets/images/prod-kova-nightstand.jpg'
import chairDetail from '../../assets/images/prod-vera-chair.jpg'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const DETAILS = [
  {
    eyebrow: 'Wood Grain & Finish',
    title: 'Warmth Beneath the Surface',
    caption:
      'Fluted walnut faces and matte oil finishes invite touch while preserving the natural rhythm and depth of real wood grain.',
    image: woodDetail,
    alt: 'Fluted walnut nightstand drawer detail with inset bronze pull',
  },
  {
    eyebrow: 'Upholstery & Stitching',
    title: 'Tailored Softness',
    caption:
      'Measured seams and heavy woven bouclé cushions maintain crisp silhouettes while offering relaxed, lasting comfort.',
    image: sofaDetail,
    alt: 'Oatmeal bouclé sofa upholstery cushions over recessed walnut base',
  },
  {
    eyebrow: 'Chair Construction',
    title: 'Quiet Balance in Form',
    caption:
      'Sweeping bentwood curves and grounded leg geometry demonstrate how structural clarity shapes both poise and support.',
    image: chairDetail,
    alt: 'Bent solid walnut dining chair backrest and linen seat construction',
  },
]

export function FurnitureDetails() {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-32">
      <Container>
        <SectionHeading
          eyebrow="Closer Study"
          title="Look Closer."
          description="Small tactile moments define how furniture feels across years of daily living."
        />

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 lg:mt-14 lg:gap-8">
          {DETAILS.map((detail, idx) => (
            <motion.article
              key={detail.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{
                duration: 0.65,
                delay: idx * 0.08,
                ease: EDITORIAL_EASE,
              }}
              className="group"
            >
              <div className="aspect-square overflow-hidden bg-white">
                <img
                  src={detail.image}
                  alt={detail.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
              </div>
              <div className="pt-5">
                <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.22em] text-walnut">
                  {detail.eyebrow}
                </p>
                <h3 className="mt-2 font-serif text-[1.6rem] font-normal text-charcoal">
                  {detail.title}
                </h3>
                <p className="mt-2.5 font-sans text-[13.5px] leading-[1.75] text-charcoal/74">
                  {detail.caption}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </Container>
    </section>
  )
}
