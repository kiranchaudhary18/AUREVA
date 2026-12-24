import { ArrowUpRight } from 'lucide-react'
import { FAQ_CATEGORIES } from '../../data/faqs'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const CATEGORY_LABELS = Object.fromEntries(
  FAQ_CATEGORIES.map((category) => [category.id, category.label]),
)

export function PopularQuestions({ items, onSelectQuestion }) {
  return (
    <section className="border-b border-charcoal/10 bg-beige/32 py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Quick Answers"
          title="Popular Questions"
          align="center"
        />

        <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {items.map((item, index) => (
            <AnimatedSection key={item.id} delay={index * 0.06} className="h-full">
              <button
                type="button"
                onClick={() => onSelectQuestion(item.id)}
                className="group flex h-full w-full cursor-pointer flex-col justify-between border border-charcoal/12 bg-cream p-6 text-left transition-colors duration-300 hover:border-walnut"
              >
                <div>
                  <p className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-walnut">
                    {CATEGORY_LABELS[item.category]}
                  </p>
                  <p className="mt-3 font-serif text-[1.28rem] font-normal leading-snug text-charcoal transition-colors group-hover:text-deep-walnut">
                    {item.question}
                  </p>
                </div>

                <span className="mt-6 inline-flex items-center gap-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal/65 transition-colors group-hover:text-deep-walnut">
                  <span>View Answer</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.5}
                  />
                </span>
              </button>
            </AnimatedSection>
          ))}
        </div>
      </Container>
    </section>
  )
}
