import { ArrowUpRight } from 'lucide-react'
import { POPULAR_TOPICS } from '../../data/journalArticles'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

export function PopularTopics({ onSelectCategory }) {
  return (
    <section className="border-t border-charcoal/10 bg-beige/40 py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Popular Topics"
          title="Find Your Next Inspiration"
          description="Select a theme to filter related stories across the AUREVA Journal."
          align="center"
        />

        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_TOPICS.map((topic) => (
            <button
              key={topic.label}
              type="button"
              onClick={() => onSelectCategory(topic.category)}
              className="group flex cursor-pointer items-center justify-between border border-charcoal/14 bg-cream px-6 py-5 text-left transition-colors duration-300 hover:border-deep-walnut hover:bg-beige/45"
            >
              <div>
                <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-walnut">
                  {topic.category}
                </p>
                <p className="mt-1 font-serif text-[1.35rem] text-charcoal transition-colors group-hover:text-deep-walnut">
                  {topic.label}
                </p>
              </div>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-charcoal/55 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-deep-walnut"
                strokeWidth={1.45}
              />
            </button>
          ))}
        </div>
      </Container>
    </section>
  )
}
