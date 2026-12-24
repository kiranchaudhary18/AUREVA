import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Star } from 'lucide-react'
import {
  COLOR_SWATCHES,
  FILTER_CATEGORIES,
  FILTER_COLORS,
  FILTER_MATERIALS,
  PRICE_BOUNDS,
} from '../../data/products'
import { formatINR } from '../../utils/formatCurrency'

const SIDEBAR_CATEGORIES = FILTER_CATEGORIES.filter((c) => c.key !== 'all')

function FilterGroup({ title, defaultOpen = true, children }) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className="border-b border-charcoal/12 py-5">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full cursor-pointer items-center justify-between text-left"
      >
        <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal">
          {title}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-charcoal/55 transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
          strokeWidth={1.45}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CheckboxItem({ label, checked, onChange, meta }) {
  return (
    <label className="group flex cursor-pointer items-center justify-between gap-3 py-1.5">
      <span className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer sr-only"
        />
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
            checked
              ? 'border-deep-walnut bg-deep-walnut text-cream'
              : 'border-charcoal/28 bg-transparent group-hover:border-charcoal'
          }`}
        >
          {checked && <Check className="h-3 w-3" strokeWidth={2.2} />}
        </span>
        <span
          className={`font-sans text-[13px] transition-colors ${
            checked
              ? 'font-medium text-charcoal'
              : 'text-charcoal/78 group-hover:text-charcoal'
          }`}
        >
          {label}
        </span>
      </span>
      {typeof meta === 'number' && (
        <span className="font-sans text-[11px] text-charcoal/45">{meta}</span>
      )}
    </label>
  )
}

/**
 * Shared filter controls used inside both desktop FilterSidebar and mobile FilterDrawer.
 */
export function FilterControls({
  selectedCategories,
  onToggleCategory,
  priceRange,
  onPriceChange,
  selectedMaterials,
  onToggleMaterial,
  selectedColors,
  onToggleColor,
  availability,
  onAvailabilityChange,
  minRating,
  onMinRatingChange,
  onClearAll,
  activeFilterCount,
  categoryCounts,
}) {
  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-charcoal/12 pb-4">
        <div className="flex items-center gap-2">
          <h2 className="font-serif text-[1.45rem] font-normal text-charcoal">
            Refine
          </h2>
          {activeFilterCount > 0 && (
            <span className="font-sans text-[11px] text-walnut">
              ({activeFilterCount})
            </span>
          )}
        </div>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="cursor-pointer font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-deep-walnut underline-offset-4 transition-colors hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      {/* A. Categories */}
      <FilterGroup title="Categories" defaultOpen>
        <div className="space-y-0.5">
          {SIDEBAR_CATEGORIES.map((cat) => (
            <CheckboxItem
              key={cat.key}
              label={cat.label === 'Dining Room' ? 'Dining' : cat.label}
              checked={selectedCategories.includes(cat.key)}
              onChange={() => onToggleCategory(cat.key)}
              meta={categoryCounts?.[cat.key]}
            />
          ))}
        </div>
      </FilterGroup>

      {/* B. Price Range */}
      <FilterGroup title="Price Range" defaultOpen>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="filter-price-min"
                className="block font-sans text-[10px] uppercase tracking-[0.16em] text-charcoal/55"
              >
                Min
              </label>
              <input
                id="filter-price-min"
                type="number"
                min={PRICE_BOUNDS.min}
                max={priceRange[1]}
                step={PRICE_BOUNDS.step}
                value={priceRange[0]}
                onChange={(event) => {
                  const val = Math.max(
                    PRICE_BOUNDS.min,
                    Math.min(Number(event.target.value) || 0, priceRange[1]),
                  )
                  onPriceChange([val, priceRange[1]])
                }}
                className="mt-1 h-9 w-full border border-charcoal/20 bg-white px-2.5 font-sans text-[12.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="filter-price-max"
                className="block font-sans text-[10px] uppercase tracking-[0.16em] text-charcoal/55"
              >
                Max
              </label>
              <input
                id="filter-price-max"
                type="number"
                min={priceRange[0]}
                max={PRICE_BOUNDS.max}
                step={PRICE_BOUNDS.step}
                value={priceRange[1]}
                onChange={(event) => {
                  const val = Math.min(
                    PRICE_BOUNDS.max,
                    Math.max(Number(event.target.value) || 0, priceRange[0]),
                  )
                  onPriceChange([priceRange[0], val])
                }}
                className="mt-1 h-9 w-full border border-charcoal/20 bg-white px-2.5 font-sans text-[12.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
              />
            </div>
          </div>

          <div>
            <input
              type="range"
              aria-label="Maximum price"
              min={PRICE_BOUNDS.min}
              max={PRICE_BOUNDS.max}
              step={PRICE_BOUNDS.step}
              value={priceRange[1]}
              onChange={(event) => {
                const val = Math.max(Number(event.target.value), priceRange[0])
                onPriceChange([priceRange[0], val])
              }}
              className="h-1 w-full cursor-pointer appearance-none bg-beige accent-deep-walnut"
            />
            <div className="mt-2 flex items-center justify-between font-sans text-[11px] text-charcoal/60">
              <span>{formatINR(priceRange[0])}</span>
              <span>{formatINR(priceRange[1])}</span>
            </div>
          </div>
        </div>
      </FilterGroup>

      {/* C. Material */}
      <FilterGroup title="Material" defaultOpen>
        <div className="space-y-0.5">
          {FILTER_MATERIALS.map((material) => (
            <CheckboxItem
              key={material}
              label={material}
              checked={selectedMaterials.includes(material)}
              onChange={() => onToggleMaterial(material)}
            />
          ))}
        </div>
      </FilterGroup>

      {/* D. Color */}
      <FilterGroup title="Color" defaultOpen>
        <div className="grid grid-cols-2 gap-2">
          {FILTER_COLORS.map((color) => {
            const selected = selectedColors.includes(color)
            return (
              <button
                key={color}
                type="button"
                onClick={() => onToggleColor(color)}
                aria-pressed={selected}
                className={`flex cursor-pointer items-center gap-2.5 border px-2.5 py-2 text-left transition-colors ${
                  selected
                    ? 'border-deep-walnut bg-beige/45'
                    : 'border-charcoal/14 hover:border-charcoal/40'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 border border-charcoal/20"
                  style={{ backgroundColor: COLOR_SWATCHES[color] }}
                />
                <span className="truncate font-sans text-[12px] text-charcoal">
                  {color}
                </span>
              </button>
            )
          })}
        </div>
      </FilterGroup>

      {/* E. Availability */}
      <FilterGroup title="Availability" defaultOpen={false}>
        <div className="space-y-0.5">
          {[
            { value: 'in-stock', label: 'In Stock' },
            { value: 'out-of-stock', label: 'Out of Stock' },
          ].map((option) => (
            <CheckboxItem
              key={option.value}
              label={option.label}
              checked={availability.includes(option.value)}
              onChange={() => onAvailabilityChange(option.value)}
            />
          ))}
        </div>
      </FilterGroup>

      {/* F. Rating */}
      <FilterGroup title="Rating" defaultOpen={false}>
        <div className="space-y-2">
          {[4, 3].map((stars) => {
            const active = minRating === stars
            return (
              <button
                key={stars}
                type="button"
                onClick={() => onMinRatingChange(active ? 0 : stars)}
                aria-pressed={active}
                className={`flex w-full cursor-pointer items-center justify-between border px-3 py-2 font-sans text-[12.5px] transition-colors ${
                  active
                    ? 'border-deep-walnut bg-beige/45 font-medium text-charcoal'
                    : 'border-charcoal/14 text-charcoal/78 hover:border-charcoal/40'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Star
                    className="h-3.5 w-3.5 text-walnut"
                    strokeWidth={1.3}
                    fill="currentColor"
                  />
                  <span>{stars} Stars &amp; Above</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 text-deep-walnut" strokeWidth={2} />}
              </button>
            )
          })}
        </div>
      </FilterGroup>

      {/* Bottom Clear Action */}
      {activeFilterCount > 0 && (
        <div className="pt-6">
          <button
            type="button"
            onClick={onClearAll}
            className="w-full cursor-pointer border border-charcoal/25 px-4 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors duration-300 hover:border-charcoal hover:bg-charcoal hover:text-cream"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  )
}

export function FilterSidebar(props) {
  return (
    <aside className="hidden lg:block lg:w-[270px] lg:shrink-0 xl:w-[285px]">
      <div className="sticky top-[108px] pr-2">
        <FilterControls {...props} />
      </div>
    </aside>
  )
}
