import { Container } from '../common/Container'
import { ProductCard } from '../common/ProductCard'
import { SectionHeading } from '../common/SectionHeading'

export function FeaturedProducts({ products }) {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Featured Pieces"
          title="Pieces Worth Coming Home To"
          description="Signature designs balancing architectural clarity with enduring daily comfort."
          actionLabel="Shop All Furniture"
          actionTo="/shop"
        />

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:mt-14 lg:grid-cols-4 lg:gap-x-7">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </Container>
    </section>
  )
}
