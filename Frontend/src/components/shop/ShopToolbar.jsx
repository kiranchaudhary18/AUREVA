import { LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react'
import { SORT_OPTIONS } from '../../data/products'

export function ShopToolbar({
  totalFound,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  onOpenMobileFilters,
  activeFilterCount,
  searchQuery,
  onSearchChange,
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-charcoal/12 pb-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Left: Count & Mobile Filter Button */}
        <div className="flex items-center justify-between gap-4">
          <p className="font-sans text-[12.5px] tracking-[0.04em] text-charcoal/72">
            Showing{' '}
            <span className="font-medium text-charcoal">{totalFound}</span>{' '}
            {totalFound === 1 ? 'piece' : 'pieces'}
          </p>

          <button
            type="button"
            onClick={onOpenMobileFilters}
            className="inline-flex cursor-pointer items-center gap-2 border border-charcoal/25 px-4 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal hover:bg-beige/40 lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-deep-walnut px-1 text-[9.5px] text-cream">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Right: Inline Search, Sort Dropdown, Grid/List Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-56 sm:flex-none md:w-60">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-charcoal/48"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search pieces..."
              aria-label="Search products by name"
              className="h-10 w-full border border-charcoal/20 bg-white pl-9 pr-8 font-sans text-[12.5px] text-charcoal placeholder:text-charcoal/45 transition-colors focus:border-deep-walnut focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-charcoal/50 transition-colors hover:text-charcoal"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>

          {/* Sort Select */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="shop-sort"
              className="hidden font-sans text-[10.5px] uppercase tracking-[0.18em] text-charcoal/55 sm:inline"
            >
              Sort
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(event) => onSortChange(event.target.value)}
              className="h-10 cursor-pointer border border-charcoal/20 bg-white px-3.5 font-sans text-[12.5px] text-charcoal transition-colors focus:border-deep-walnut focus:outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Grid / List View Toggle */}
          <div
            className="hidden items-center border border-charcoal/20 bg-white sm:inline-flex"
            role="group"
            aria-label="View mode"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center transition-colors ${
                viewMode === 'grid'
                  ? 'bg-charcoal text-cream'
                  : 'text-charcoal/65 hover:text-charcoal'
              }`}
            >
              <LayoutGrid className="h-4 w-4" strokeWidth={1.45} />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center transition-colors ${
                viewMode === 'list'
                  ? 'bg-charcoal text-cream'
                  : 'text-charcoal/65 hover:text-charcoal'
              }`}
            >
              <List className="h-4 w-4" strokeWidth={1.45} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
