import { motion } from 'framer-motion'
import { JOURNAL_CATEGORIES } from '../../data/journalArticles'
import { Container } from '../common/Container'

export function JournalCategories({
  activeCategory,
  onSelectCategory,
  counts,
  totalVisible,
}) {
  return (
    <div className="border-b border-charcoal/12 bg-beige/30 py-8">
      <Container>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.26em] text-walnut">
              Journal Index
            </p>
            <h2 className="mt-1.5 font-serif text-[1.95rem] font-normal text-charcoal sm:text-[2.25rem]">
              Explore by Interest
            </h2>
          </div>

          <p className="font-sans text-[12px] uppercase tracking-[0.18em] text-charcoal/62">
            {totalVisible} {totalVisible === 1 ? 'Story' : 'Stories'}
          </p>
        </div>

        <nav
          aria-label="Journal categories"
          className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 sm:gap-3"
          style={{ scrollbarWidth: 'none' }}
        >
          {JOURNAL_CATEGORIES.map((category) => {
            const isActive = activeCategory === category
            const count = counts?.[category] ?? 0
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                aria-pressed={isActive}
                className={`relative shrink-0 cursor-pointer border px-4 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-300 ${
                  isActive
                    ? 'border-charcoal text-cream'
                    : 'border-charcoal/16 bg-cream text-charcoal/80 hover:border-charcoal/40 hover:text-charcoal'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-journal-category"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 bg-charcoal"
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">
                  {category}{' '}
                  <span
                    className={`ml-1 text-[10px] ${
                      isActive ? 'text-cream/70' : 'text-charcoal/45'
                    }`}
                  >
                    ({count})
                  </span>
                </span>
              </button>
            )
          })}
        </nav>
      </Container>
    </div>
  )
}
