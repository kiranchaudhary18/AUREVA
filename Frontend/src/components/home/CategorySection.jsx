import { CategoryCard } from '../common/CategoryCard'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

export function CategorySection({ categories }) {
  return (
    <section className="bg-beige/45 py-20 sm:py-24 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Shop By Category"
          title="Explore Our Collections"
          description="Timeless silhouettes composed for every room of the modern residence."
          actionLabel="View All Collections"
          actionTo="/collections"
        />

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-7">
          {categories.map((category, index) => (
            <CategoryCard key={category.id} category={category} index={index} />
          ))}
        </div>
      </Container>
    </section>
  )
}
