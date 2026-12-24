import { CATEGORIES } from '../../data/categories'
import { CategoryCard } from '../common/CategoryCard'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const PRIMARY_ROOMS = [
  { id: 'living', displayName: 'Living Room' },
  { id: 'bedroom', displayName: 'Bedroom' },
  { id: 'dining', displayName: 'Dining Room' },
]

const SECONDARY_ROOMS = [
  { id: 'office', displayName: 'Home Office' },
  { id: 'decor', displayName: 'Lighting & Decor' },
]

function mapCategories(entries) {
  return entries
    .map(({ id, displayName }) => {
      const base = CATEGORIES.find((cat) => cat.id === id)
      return base ? { ...base, name: displayName } : null
    })
    .filter(Boolean)
}

export function AboutCategories() {
  const topRow = mapCategories(PRIMARY_ROOMS)
  const bottomRow = mapCategories(SECONDARY_ROOMS)

  return (
    <section className="border-t border-charcoal/10 bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Explore By Room"
          title="Made for Every Corner."
          description="Discover cohesive collections composed to bring serenity across every space of your home."
          actionLabel="View All Furniture"
          actionTo="/shop"
        />

        {/* Balanced 3-up Top Row */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-7">
          {topRow.map((category, index) => (
            <CategoryCard key={category.id} category={category} index={index} />
          ))}
        </div>

        {/* Balanced 2-up Bottom Row */}
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-7 lg:gap-7">
          {bottomRow.map((category, index) => (
            <CategoryCard
              key={category.id}
              category={category}
              index={index + 3}
            />
          ))}
        </div>
      </Container>
    </section>
  )
}
