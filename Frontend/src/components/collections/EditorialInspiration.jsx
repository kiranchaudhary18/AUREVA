import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { EDITORIAL_INSPIRATION_BLOCKS } from '../../data/collections'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function EditorialInspiration() {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-32">
      <Container>
        <SectionHeading
          eyebrow="Living Stories"
          title="Designed Around the Way You Live."
          description="Quiet architectural vignettes exploring how thoughtful pieces shape daily moments."
          align="left"
        />

        <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-3 lg:mt-16 lg:gap-8">
          {EDITORIAL_INSPIRATION_BLOCKS.map((block, index) => (
            <motion.article
              key={block.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{
                duration: 0.7,
                delay: index * 0.09,
                ease: EDITORIAL_EASE,
              }}
              className={`group flex flex-col ${
                index === 1 ? 'md:mt-10' : ''
              }`}
            >
              <Link
                to={block.to}
                className="block aspect-[4/5] w-full overflow-hidden bg-beige"
              >
                <img
                  src={block.image}
                  alt={block.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
              </Link>

              <div className="pt-6">
                <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                  {block.label}
                </p>
                <h3 className="mt-2 font-serif text-[1.8rem] font-normal leading-snug text-charcoal transition-colors group-hover:text-deep-walnut">
                  <Link to={block.to}>{block.title}</Link>
                </h3>
                <p className="mt-3 font-sans text-[14px] leading-relaxed text-charcoal/74">
                  {block.description}
                </p>
                <Link
                  to={block.to}
                  className="mt-4 inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/80 transition-colors hover:text-deep-walnut"
                >
                  <span>View Story</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.5}
                  />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </Container>
    </section>
  )
}
