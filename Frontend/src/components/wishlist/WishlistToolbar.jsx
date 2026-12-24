import { ArrowUpDown, ShoppingBag, Trash2 } from 'lucide-react'

const SORT_OPTIONS = [
  { value: 'recent', label: 'Recently Added' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
]

export function WishlistToolbar({
  count,
  sortBy,
  onSortChange,
  onMoveAllToCart,
  isMovingAll,
  hasInStockItems,
  onOpenClearModal,
  isClearing,
}) {
  return (
    <div className="flex flex-col gap-5 border-b border-charcoal/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h2 className="font-serif text-[1.8rem] font-normal leading-tight text-charcoal sm:text-[2.1rem]">
          Your Saved Furniture
        </h2>
        <p className="mt-1 font-sans text-[12.5px] tracking-[0.04em] text-charcoal/62">
          {count} {count === 1 ? 'item' : 'items'} saved in your wishlist
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Sort Dropdown */}
        <label className="relative inline-flex items-center">
          <span className="sr-only">Sort saved furniture</span>
          <ArrowUpDown
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-walnut"
            strokeWidth={1.5}
          />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort wishlist"
            className="h-10 cursor-pointer appearance-none border border-charcoal/20 bg-white pl-9 pr-8 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal transition-colors focus:border-deep-walnut focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        {/* Move All to Cart */}
        <button
          type="button"
          disabled={!hasInStockItems || isMovingAll || isClearing}
          onClick={onMoveAllToCart}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 bg-charcoal px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isMovingAll ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border border-cream/35 border-t-cream" />
          ) : (
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
          )}
          <span>{isMovingAll ? 'Moving...' : 'Move All to Cart'}</span>
        </button>

        {/* Clear Wishlist */}
        <button
          type="button"
          disabled={isClearing || isMovingAll}
          onClick={onOpenClearModal}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 border border-charcoal/22 bg-transparent px-4 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/80 transition-colors duration-300 hover:border-deep-walnut hover:text-deep-walnut disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.45} />
          <span>Clear Wishlist</span>
        </button>
      </div>
    </div>
  )
}
