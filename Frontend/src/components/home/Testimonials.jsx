import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { TESTIMONIALS } from '../../data/testimonials'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function Testimonials() {
  const [startIndex, setStartIndex] = useState(0)
  const total = TESTIMONIALS.length

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + total) % total)
  }

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % total)
  }

  // Always display 3 cards cleanly rotating through testimonials
  const visibleItems = [0, 1, 2].map(
    (offset) => TESTIMONIALS[(startIndex + offset) % total],
  )

  return (
    <section className="bg-beige/45 py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Client Reflections"
            title="Loved By Our Customers"
          />

          <div className="flex items-center gap-2.5 self-start sm:self-end">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonials"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-charcoal/25 text-charcoal transition-colors duration-300 hover:border-charcoal hover:bg-charcoal hover:text-cream"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonials"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-charcoal/25 text-charcoal transition-colors duration-300 hover:border-charcoal hover:bg-charcoal hover:text-cream"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={startIndex}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
            className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:mt-14 lg:gap-7"
          >
            {visibleItems.map((item) => (
              <article
                key={item.id}
                className="flex h-full flex-col justify-between border border-charcoal/10 bg-cream p-8 sm:p-9"
              >
                <div>
                  <div
                    className="flex items-center gap-1 text-walnut"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {Array.from({ length: item.rating }).map((_, starIndex) => (
                      <Star
                        key={starIndex}
                        className="h-3.5 w-3.5"
                        strokeWidth={1.3}
                        fill="currentColor"
                      />
                    ))}
                  </div>

                  <blockquote className="mt-6 font-serif text-[1.35rem] leading-[1.48] text-charcoal sm:text-[1.45rem]">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="mt-8 border-t border-charcoal/12 pt-5">
                  <p className="font-sans text-[13px] font-medium tracking-[0.04em] text-charcoal">
                    {item.name}
                    <span className="ml-2 font-normal text-charcoal/55">
                      &bull; {item.location}
                    </span>
                  </p>
                  <p className="mt-1 font-sans text-[11px] uppercase tracking-[0.18em] text-deep-walnut">
                    Purchased: {item.product}
                  </p>
                </div>
              </article>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Subtle indicator dots */}
        <div className="mt-8 flex items-center justify-center gap-2">
          {TESTIMONIALS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStartIndex(idx)}
              aria-label={`Show testimonial ${idx + 1}`}
              className={`h-1.5 cursor-pointer transition-all duration-300 ${
                idx === startIndex
                  ? 'w-7 bg-deep-walnut'
                  : 'w-2 bg-charcoal/25 hover:bg-walnut'
              }`}
            />
          ))}
        </div>
      </Container>
    </section>
  )
}
