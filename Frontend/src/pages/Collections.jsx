import editorialBanner from '../assets/images/editorial-banner.jpg'
import { CollectionBanner } from '../components/collections/CollectionBanner'
import { CollectionGrid } from '../components/collections/CollectionGrid'
import { CollectionsHero } from '../components/collections/CollectionsHero'
import { EditorialInspiration } from '../components/collections/EditorialInspiration'
import { FeaturedCollection } from '../components/collections/FeaturedCollection'

export function Collections() {
  const handleExploreScroll = () => {
    const el = document.getElementById('curated-collections')
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="bg-cream">
      <CollectionsHero onExploreClick={handleExploreScroll} />

      <FeaturedCollection />

      <CollectionGrid />

      <EditorialInspiration />

      <CollectionBanner
        variant="beige"
        eyebrow="Our Philosophy"
        title="Good Design Lives Beyond Trends."
        description="At AUREVA, we believe the most meaningful spaces are created through thoughtful details, timeless materials and furniture designed for real life."
        ctaLabel="Discover Our Story"
        ctaTo="/about"
      />

      <CollectionBanner
        variant="image"
        image={editorialBanner}
        imageAlt="Warm architectural dining and living space with solid walnut furniture"
        eyebrow="Complete Catalog"
        title="Found Your Style?"
        description="Explore the complete AUREVA collection and find pieces that feel like home."
        ctaLabel="Shop All Furniture"
        ctaTo="/shop"
      />
    </div>
  )
}
