import { useEffect, useState } from 'react'
import { ALL_PRODUCTS } from '../../data/products'
import { Container } from '../common/Container'
import { ProductCard } from '../common/ProductCard'
import { SectionHeading } from '../common/SectionHeading'

const STORAGE_KEY = 'aureva_recently_viewed'

export function RecentlyViewed({ currentProductId }) {
  const [recentProducts, setRecentProducts] = useState([])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      const parsed = raw ? JSON.parse(raw) : []
      const ids = Array.isArray(parsed) ? parsed : []

      // Display previously viewed pieces excluding current product (up to 4)
      const displayItems = ids
        .filter((id) => id !== currentProductId)
        .map((id) => ALL_PRODUCTS.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 4)

      setRecentProducts(displayItems)

      // Persist current product at front without duplicates (keep up to 8)
      const updatedIds = [
        currentProductId,
        ...ids.filter((id) => id !== currentProductId),
      ].slice(0, 8)
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedIds))
    } catch {
      setRecentProducts([])
    }
  }, [currentProductId])

  if (recentProducts.length === 0) return null

  return (
    <section className="border-t border-charcoal/10 bg-cream py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Your History"
          title="Recently Viewed"
        />

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:mt-14 lg:grid-cols-4 lg:gap-x-7">
          {recentProducts.map((product, index) => (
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
