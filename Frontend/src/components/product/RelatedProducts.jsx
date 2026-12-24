import { Container } from '../common/Container'
import { ProductCard } from '../common/ProductCard'
import { SectionHeading } from '../common/SectionHeading'

export function RelatedProducts({ products }) {
  if (!products || products.length === 0) return null

  return (
    <section className="border-t border-charcoal/10 bg-beige/35 py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Curated Pairings"
          title="You May Also Love"
          actionLabel="Explore Shop"
          actionTo="/shop"
        />

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:mt-14 lg:grid-cols-4 lg:gap-x-7">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index}
              showRating
            />
          ))}
        </div>
      </Container>
    </section>
  )
}
