import { ALL_PRODUCTS } from '../../data/products'
import { Container } from '../common/Container'
import { ProductCard } from '../common/ProductCard'
import { SectionHeading } from '../common/SectionHeading'

export function RelatedProducts({ productIds }) {
  const products = (productIds || [])
    .map((id) => ALL_PRODUCTS.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 4)

  if (products.length === 0) return null

  return (
    <section className="border-t border-charcoal/10 bg-cream py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Featured Pieces"
          title="Furniture That Complements This Story"
          actionLabel="Browse Shop"
          actionTo="/shop"
        />

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:mt-14 lg:grid-cols-4 lg:gap-x-7">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </Container>
    </section>
  )
}
