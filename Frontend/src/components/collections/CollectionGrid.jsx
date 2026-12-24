import { useEffect, useState } from 'react'
import { COLLECTIONS } from '../../data/collections'
import { fetchCollections } from '../../services/collectionService'
import { normalizeCollection } from '../../utils/apiAdapters'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'
import { CollectionCard } from './CollectionCard'

export function CollectionGrid() {
  const [collections, setCollections] = useState(COLLECTIONS)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadCollections() {
      try {
        const res = await fetchCollections(
          { page: 1, limit: 12 },
          { signal: controller.signal },
        )
        if (!active) return
        const apiList = res?.data?.collections
        if (Array.isArray(apiList) && apiList.length > 0) {
          const normalized = apiList
            .map((col, idx) => normalizeCollection(col, idx))
            .filter(Boolean)
          if (normalized.every((col) => Boolean(col.coverImage))) {
            setCollections(normalized)
          }
        }
      } catch {
        // Keep local curated collection fallback
      }
    }

    loadCollections()
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  return (
    <section
      id="curated-collections"
      className="scroll-mt-20 border-t border-charcoal/10 bg-beige/30 py-20 sm:py-24 lg:py-28"
    >
      <Container>
        <SectionHeading
          eyebrow="Curated Themes"
          title="Explore Our Curated Collections"
          description="Every collection tells a different story. Find the one that feels like yours."
          align="center"
        />

        <div className="mt-10 lg:mt-14">
          {collections.map((collection, index) => (
            <CollectionCard
              key={collection.id}
              collection={collection}
              index={index}
            />
          ))}
        </div>
      </Container>
    </section>
  )
}
