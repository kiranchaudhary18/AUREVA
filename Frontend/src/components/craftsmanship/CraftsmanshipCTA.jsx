import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { SHOP_PRODUCTS } from '../../data/products'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { ProductCard } from '../common/ProductCard'
import { SectionHeading } from '../common/SectionHeading'

const RELATED_IDS = [
  'forma-dining-table',
  'elara-sideboard',
  'haven-accent-chair',
  'terra-console-table',
]

export function CraftsmanshipCTA() {
  const featuredPieces = RELATED_IDS.map((id) =>
    SHOP_PRODUCTS.find((product) => product.id === id),
  ).filter(Boolean)

  return (
    <>
      {/* Brand Philosophy Banner */}
      <section className="border-y border-charcoal/12 bg-beige py-24 sm:py-28 lg:py-32">
        <Container>
          <AnimatedSection className="mx-auto max-w-2xl text-center">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-deep-walnut">
              Living Ethos
            </p>
            <h2 className="mt-4 font-serif text-[2.5rem] font-normal leading-[1.08] text-charcoal sm:text-[3.4rem]">
              Made to Be Part of Your Everyday.
            </h2>
            <p className="mx-auto mt-5 max-w-lg font-sans text-[15px] leading-[1.82] text-charcoal/78">
              Good furniture does more than complete a room. It becomes part of
              the moments, memories and routines that make a space yours.
            </p>
            <div className="mt-9">
              <Link
                to="/collections"
                className="group inline-flex items-center gap-3 bg-charcoal px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
              >
                <span>Explore Our Collections</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </AnimatedSection>
        </Container>
      </section>

      {/* Secondary Related Products Showcase */}
      <section className="bg-cream py-20 sm:py-24 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="Selected Pieces"
            title="Discover Thoughtful Design."
            actionLabel="View Shop"
            actionTo="/shop"
          />

          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:mt-14 lg:grid-cols-4 lg:gap-x-7">
            {featuredPieces.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </Container>
      </section>

      {/* Final CTA */}
      <section className="border-t border-charcoal/12 bg-beige/40 py-20 sm:py-24 lg:py-28">
        <Container>
          <AnimatedSection className="mx-auto max-w-2xl text-center">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
              AUREVA &mdash; Furniture &amp; Living
            </p>
            <h2 className="mt-4 font-serif text-[2.4rem] font-normal leading-[1.1] text-charcoal sm:text-[3.2rem]">
              Find Pieces That Feel Like You.
            </h2>
            <p className="mx-auto mt-4 max-w-lg font-sans text-[14.5px] leading-relaxed text-charcoal/76 sm:text-[15px]">
              Explore furniture designed to bring character, comfort and
              timeless style into your home.
            </p>
            <div className="mt-9">
              <Link
                to="/shop"
                className="group inline-flex items-center gap-3 bg-charcoal px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
              >
                <span>Shop All Furniture</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </AnimatedSection>
        </Container>
      </section>
    </>
  )
}
