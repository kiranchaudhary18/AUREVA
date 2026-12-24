import { RotateCcw } from 'lucide-react'
import { FAQ_CATEGORIES } from '../../data/faqs'

export function FAQCategoryTabs({
  activeCategory,
  onSelectCategory,
  resultCount,
  hasActiveFilters,
  onClearFilters,
}) {
  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="FAQ categories"
        className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
      >
        {FAQ_CATEGORIES.map((category) => {
          const isActive = activeCategory === category.id
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(category.id)}
              className={`cursor-pointer border px-4 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-250 sm:px-5 ${
                isActive
                  ? 'border-charcoal bg-charcoal text-cream'
                  : 'border-charcoal/16 bg-cream text-charcoal/78 hover:border-walnut hover:text-deep-walnut'
              }`}
            >
              {category.label}
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-charcoal/10 pb-4">
        <p className="font-sans text-[13px] text-charcoal/70">
          Showing{' '}
          <span className="font-medium text-charcoal">{resultCount}</span>{' '}
          {resultCount === 1 ? 'question' : 'questions'}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-deep-walnut transition-colors hover:text-charcoal"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Clear Filters</span>
          </button>
        )}
      </div>
    </div>
  )
}
