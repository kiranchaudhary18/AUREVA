import { motion } from 'framer-motion'
import {
  Armchair,
  BedDouble,
  Briefcase,
  Lamp,
  LayoutGrid,
  SunMedium,
  UtensilsCrossed,
} from 'lucide-react'
import { FILTER_CATEGORIES } from '../../data/products'
import { Container } from '../common/Container'

const CATEGORY_ICONS = {
  all: LayoutGrid,
  living: Armchair,
  bedroom: BedDouble,
  dining: UtensilsCrossed,
  office: Briefcase,
  outdoor: SunMedium,
  decor: Lamp,
}

export function CategoryFilter({ activeCategory, onSelectCategory, counts }) {
  return (
    <div className="border-b border-charcoal/12 bg-cream">
      <Container>
        <nav
          aria-label="Product categories"
          className="flex items-center gap-2 overflow-x-auto py-4 sm:gap-3"
          style={{ scrollbarWidth: 'none' }}
        >
          {FILTER_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.key] || LayoutGrid
            const isActive = activeCategory === category.key
            const count = counts?.[category.key]

            return (
              <button
                key={category.key}
                type="button"
                onClick={() => onSelectCategory(category.key)}
                aria-pressed={isActive}
                className={`relative inline-flex shrink-0 cursor-pointer items-center gap-2.5 border px-4 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-300 sm:px-5 ${
                  isActive
                    ? 'border-charcoal text-cream'
                    : 'border-charcoal/15 bg-transparent text-charcoal/80 hover:border-charcoal/40 hover:text-charcoal'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-category-bg"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 bg-charcoal"
                  />
                )}
                <Icon
                  className="relative z-10 h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.45}
                />
                <span className="relative z-10 whitespace-nowrap">
                  {category.label}
                </span>
                {typeof count === 'number' && (
                  <span
                    className={`relative z-10 text-[10px] ${
                      isActive ? 'text-cream/70' : 'text-charcoal/45'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </Container>
    </div>
  )
}
