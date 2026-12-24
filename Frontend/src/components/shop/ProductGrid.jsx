import { AnimatePresence, motion } from 'framer-motion'
import { Armchair } from 'lucide-react'
import { ProductCard } from '../common/ProductCard'

export function ProductGrid({ products, viewMode, onClearFilters }) {
  if (products.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center border border-charcoal/12 bg-beige/30 px-6 py-24 text-center"
      >
        <div className="flex h-14 w-14 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
          <Armchair className="h-6 w-6" strokeWidth={1.25} />
        </div>
        <h3 className="mt-6 font-serif text-3xl font-normal text-charcoal">
          No pieces found.
        </h3>
        <p className="mt-3 max-w-sm font-sans text-[14px] leading-relaxed text-charcoal/70">
          Try adjusting your filters to discover something beautiful.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-8 cursor-pointer bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
        >
          Clear Filters
        </button>
      </motion.div>
    )
  }

  return (
    <motion.div
      layout
      className={
        viewMode === 'list'
          ? 'flex flex-col gap-5'
          : 'grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 md:grid-cols-3 xl:grid-cols-4'
      }
    >
      <AnimatePresence mode="popLayout">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            index={index}
            layout={viewMode}
            showRating
          />
        ))}
      </AnimatePresence>
    </motion.div>
  )
}
