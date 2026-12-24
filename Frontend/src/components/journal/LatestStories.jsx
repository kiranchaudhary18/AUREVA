import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'
import { ArticleCard } from './ArticleCard'

export function LatestStories({ articles, activeCategory, onResetCategory }) {
  return (
    <section
      id="latest-stories"
      className="scroll-mt-24 bg-cream py-20 sm:py-24 lg:py-28"
    >
      <Container>
        <SectionHeading
          eyebrow="Editorial Archive"
          title={
            activeCategory === 'All Stories'
              ? 'Latest Stories'
              : activeCategory
          }
          description="Essays, practical guides, and calm inspiration curated by AUREVA Editorial."
        />

        {articles.length === 0 ? (
          <div className="mt-12 flex flex-col items-center border border-charcoal/12 bg-beige/30 px-6 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
              <BookOpen className="h-6 w-6" strokeWidth={1.25} />
            </div>
            <h3 className="mt-5 font-serif text-3xl font-normal text-charcoal">
              No stories in this category yet.
            </h3>
            <p className="mt-2 max-w-sm font-sans text-[14px] text-charcoal/70">
              Explore all stories to discover interiors, furniture guides, and
              decor inspiration.
            </p>
            <button
              type="button"
              onClick={onResetCategory}
              className="mt-7 cursor-pointer bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
            >
              View All Stories
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="mt-12 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14"
          >
            <AnimatePresence mode="popLayout">
              {articles.map((article, index) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  index={index}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </Container>
    </section>
  )
}
