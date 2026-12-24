import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'
import { ArticleCard } from './ArticleCard'

export function RelatedArticles({ articles }) {
  if (!articles || articles.length === 0) return null

  return (
    <section className="border-t border-charcoal/12 bg-beige/35 py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Continue Reading"
          title="Related Stories"
          actionLabel="All Journal Stories"
          actionTo="/journal"
        />

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 lg:mt-14">
          {articles.map((article, idx) => (
            <ArticleCard key={article.id} article={article} index={idx} />
          ))}
        </div>
      </Container>
    </section>
  )
}
