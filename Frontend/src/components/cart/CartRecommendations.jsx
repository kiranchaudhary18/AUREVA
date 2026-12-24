import { useMemo } from 'react'
import { SHOP_PRODUCTS } from '../../data/products'
import { Container } from '../common/Container'
import { ProductCard } from '../common/ProductCard'
import { SectionHeading } from '../common/SectionHeading'

export function CartRecommendations({ cartItems }) {
  const recommended = useMemo(() => {
    const inCartIds = new Set(cartItems.map((item) => item.id))
    const available = SHOP_PRODUCTS.filter(
      (product) => !inCartIds.has(product.id) && product.inStock !== false,
    )
    const fallback = SHOP_PRODUCTS.filter(
      (product) => !inCartIds.has(product.id),
    )
    const pool = available.length >= 4 ? available : fallback
    return (pool.length >= 4 ? pool : SHOP_PRODUCTS).slice(0, 4)
  }, [cartItems])

  return (
    <section className="border-t border-charcoal/10 bg-beige/30 py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Complete Your Space"
          title="You May Also Like"
          actionLabel="View All Pieces"
          actionTo="/shop"
        />

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:mt-14 lg:grid-cols-4 lg:gap-x-7">
          {recommended.map((product, index) => (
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
