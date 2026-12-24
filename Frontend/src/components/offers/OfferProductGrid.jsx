import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'
import { OfferProductCard } from './OfferProductCard'

export function OfferProductGrid({ offer, products }) {
  return (
    <section
      id="eligible-products"
      className="scroll-mt-24 bg-cream py-20 sm:py-24 lg:py-28"
    >
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Included Furniture"
            title="Eligible Pieces"
            description={`${products.length} ${products.length === 1 ? 'piece' : 'pieces'} linked to ${offer.title}.`}
            align="left"
          />

          <Link
            to="/shop"
            className="group link-editorial inline-flex shrink-0 items-center gap-2 self-start pb-1 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:text-deep-walnut sm:self-end"
          >
            <span>Browse All Furniture</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>
        </div>

        <div className="mt-8 border border-walnut/30 bg-beige/30 px-5 py-4">
          <p className="font-sans text-[13px] leading-relaxed text-charcoal/76">
            Pricing note: The campaign label ({offer.discountLabel}) represents
            editable demo promotional metadata. Displayed item prices and cart
            totals reflect current catalog pricing from our product store.
          </p>
        </div>

        {products.length === 0 ? (
          <div className="mt-12 border border-charcoal/12 bg-beige/25 px-6 py-16 text-center">
            <h3 className="font-serif text-[1.75rem] font-normal text-charcoal">
              No eligible products are currently listed for this campaign.
            </h3>
            <p className="mx-auto mt-3 max-w-md font-sans text-[14px] text-charcoal/72">
              Explore our full collection to discover timeless pieces for your
              home.
            </p>
            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 border border-charcoal bg-charcoal px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:border-deep-walnut hover:bg-deep-walnut"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product, index) => (
              <OfferProductCard
                key={product.id}
                product={product}
                index={index}
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  )
}
