import { useEffect, useState } from 'react'
import brandIntroImage from '../assets/images/brand-intro.jpg'
import editorialBannerImage from '../assets/images/editorial-banner.jpg'
import heroImage from '../assets/images/hero.jpg'
import { BenefitsSection } from '../components/home/BenefitsSection'
import { BrandIntroduction } from '../components/home/BrandIntroduction'
import { CategorySection } from '../components/home/CategorySection'
import { EditorialBanner } from '../components/home/EditorialBanner'
import { ExploreHomePromo } from '../components/home/ExploreHomePromo'
import { FeaturedProducts } from '../components/home/FeaturedProducts'
import { HeroSection } from '../components/home/HeroSection'
import { InspirationSection } from '../components/home/InspirationSection'
import { NewArrivals } from '../components/home/NewArrivals'
import { Newsletter } from '../components/home/Newsletter'
import { Testimonials } from '../components/home/Testimonials'
import { CATEGORIES, INSPIRATION_STORIES } from '../data/categories'
import { FEATURED_PRODUCTS, NEW_ARRIVALS } from '../data/products'
import { fetchCategories } from '../services/categoryService'
import { fetchHomepageContent } from '../services/homepageService'
import { fetchFeaturedProducts, fetchNewArrivals } from '../services/productService'
import { normalizeCategory, normalizeProduct } from '../utils/apiAdapters'

/**
 * AUREVA Homepage — Sections 3 through 12.
 * Fetches dynamic homepage sections, categories, featured products, and new arrivals
 * from the backend while keeping existing local photography and data as graceful fallback
 * so the luxury minimal experience and interactive furniture hotspots never break.
 */
export function Home() {
  const [heroImg, setHeroImg] = useState(heroImage)
  const [brandImg, setBrandImg] = useState(brandIntroImage)
  const [editorialImg, setEditorialImg] = useState(editorialBannerImage)
  const [categories, setCategories] = useState(CATEGORIES)
  const [featuredProducts, setFeaturedProducts] = useState(FEATURED_PRODUCTS)
  const [newArrivals, setNewArrivals] = useState(NEW_ARRIVALS)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadHomepageData() {
      const [homeRes, catRes, featuredRes, arrivalsRes] = await Promise.allSettled([
        fetchHomepageContent({ signal: controller.signal }),
        fetchCategories({ page: 1, limit: 6 }, { signal: controller.signal }),
        fetchFeaturedProducts(8, { signal: controller.signal }),
        fetchNewArrivals(4, { signal: controller.signal }),
      ])

      if (!active) return

      if (homeRes.status === 'fulfilled') {
        const sections = homeRes.value?.data?.sections || []
        const byType = new Map(sections.map((s) => [s.sectionType, s]))
        if (byType.get('hero')?.image) setHeroImg(byType.get('hero').image)
        if (byType.get('brand-intro')?.image) {
          setBrandImg(byType.get('brand-intro').image)
        }
        if (byType.get('editorial-banner')?.image) {
          setEditorialImg(byType.get('editorial-banner').image)
        }
      }

      if (catRes.status === 'fulfilled') {
        const apiCats = catRes.value?.data?.categories
        if (Array.isArray(apiCats) && apiCats.length > 0) {
          const normalized = apiCats.map(normalizeCategory).filter(Boolean)
          if (normalized.every((c) => Boolean(c.image))) {
            setCategories(normalized)
          }
        }
      }

      if (featuredRes.status === 'fulfilled') {
        const apiFeatured = featuredRes.value?.data?.products
        if (Array.isArray(apiFeatured) && apiFeatured.length > 0) {
          setFeaturedProducts(apiFeatured.map(normalizeProduct).filter(Boolean))
        }
      }

      if (arrivalsRes.status === 'fulfilled') {
        const apiArrivals = arrivalsRes.value?.data?.products
        if (Array.isArray(apiArrivals) && apiArrivals.length > 0) {
          setNewArrivals(apiArrivals.map(normalizeProduct).filter(Boolean))
        }
      }
    }

    loadHomepageData()
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  return (
    <>
      <HeroSection image={heroImg} />
      <BrandIntroduction image={brandImg} />
      <CategorySection categories={categories} />
      <FeaturedProducts products={featuredProducts} />
      <EditorialBanner image={editorialImg} />
      <NewArrivals products={newArrivals} />
      <InspirationSection stories={INSPIRATION_STORIES} />
      <ExploreHomePromo />
      <BenefitsSection />
      <Testimonials />
      <Newsletter />
    </>
  )
}
