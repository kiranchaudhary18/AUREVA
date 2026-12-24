import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'

export function BrandPromise() {
  return (
    <section className="border-y border-charcoal/12 bg-beige py-24 sm:py-28 lg:py-32">
      <Container>
        <AnimatedSection className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-deep-walnut">
            The Aureva Promise
          </p>
          <h2 className="mt-4 font-serif text-[2.5rem] font-normal leading-[1.08] text-charcoal sm:text-[3.35rem] lg:text-[3.75rem]">
            Your Space. Your Story. Our Inspiration.
          </h2>
          <p className="mx-auto mt-5 max-w-lg font-sans text-[15px] leading-relaxed text-charcoal/78">
            Discover pieces that bring together comfort, character and timeless
            style.
          </p>
          <div className="mt-9">
            <Link
              to="/shop"
              className="group inline-flex items-center gap-3 bg-charcoal px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
            >
              <span>Explore Collection</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
          </div>
        </AnimatedSection>
      </Container>
    </section>
  )
}
