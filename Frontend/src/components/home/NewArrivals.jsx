import { Container } from '../common/Container'
import { ProductCard } from '../common/ProductCard'
import { SectionHeading } from '../common/SectionHeading'

export function NewArrivals({ products }) {
  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="New Arrivals"
          title="Fresh Perspectives"
          description="Recently introduced editions exploring honed stone, fluted walnut, and soft organic lighting."
          actionLabel="Explore New In"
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
