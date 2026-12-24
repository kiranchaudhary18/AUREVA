import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react'
import { COLOR_SWATCHES } from '../../data/products'
import { useLockBodyScroll } from '../../hooks/useScrollState'
import { useStore } from '../../hooks/useStore'
import { formatINR, getDiscountPercent } from '../../utils/formatCurrency'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function QuickViewModal() {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore()
  const [quantity, setQuantity] = useState(1)
  const [selectedColor, setSelectedColor] = useState('')

  useLockBodyScroll(Boolean(quickViewProduct))

  useEffect(() => {
    setQuantity(1)
    setSelectedColor(quickViewProduct?.colors?.[0] || '')
  }, [quickViewProduct])

  useEffect(() => {
    if (!quickViewProduct) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeQuickView()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [quickViewProduct, closeQuickView])

  const saved = quickViewProduct ? isWishlisted(quickViewProduct.id) : false
  const isOutOfStock = quickViewProduct?.inStock === false
  const discount = quickViewProduct
    ? getDiscountPercent(quickViewProduct.price, quickViewProduct.originalPrice)
    : 0

  const handleAdd = () => {
    if (!quickViewProduct || isOutOfStock) return
    addToCart(
      {
        ...quickViewProduct,
        selectedColor: selectedColor || undefined,
      },
      quantity,
    )
    closeQuickView()
  }

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
        >
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Close quick view"
            onClick={closeQuickView}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-charcoal/50"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="relative z-10 grid max-h-[90svh] w-full max-w-4xl grid-cols-1 overflow-y-auto bg-cream shadow-[0_24px_64px_rgba(41,37,31,0.22)] md:grid-cols-2 md:overflow-hidden"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={closeQuickView}
              aria-label="Close quick view"
              className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/15 bg-cream/90 text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-cream"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>

            {/* Product Image */}
            <div className="relative aspect-square bg-white md:aspect-auto md:min-h-[500px]">
              <img
                src={quickViewProduct.image}
                alt={quickViewProduct.name}
                className="h-full w-full object-cover"
              />
              {isOutOfStock ? (
                <span className="absolute left-4 top-4 bg-charcoal/85 px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-cream">
                  Out of Stock
                </span>
              ) : discount > 0 ? (
                <span className="absolute left-4 top-4 bg-deep-walnut px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-cream">
                  Save {discount}%
                </span>
              ) : null}
            </div>

            {/* Product Info */}
            <div className="flex flex-col justify-between p-7 sm:p-9">
              <div>
                <div className="flex items-center justify-between gap-2 pr-8">
                  <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-walnut">
                    {quickViewProduct.category}
                  </p>
                  <span
                    className={`font-sans text-[10.5px] uppercase tracking-[0.14em] ${
                      isOutOfStock ? 'text-charcoal/50' : 'text-deep-walnut'
                    }`}
                  >
                    {isOutOfStock ? 'Out of Stock' : 'In Stock'}
                  </span>
                </div>

                <h2
                  id="quick-view-title"
                  className="mt-2.5 font-serif text-3xl font-normal text-charcoal sm:text-[2.25rem]"
                >
                  {quickViewProduct.name}
                </h2>

                {/* Rating */}
                {quickViewProduct.rating && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <div
                      className="flex items-center gap-0.5 text-walnut"
                      aria-label={`${quickViewProduct.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5"
                          strokeWidth={1.3}
                          fill={
                            i < Math.round(quickViewProduct.rating)
                              ? 'currentColor'
                              : 'none'
                          }
                        />
                      ))}
                    </div>
                    <span className="font-sans text-[12px] text-charcoal/65">
                      {quickViewProduct.rating.toFixed(1)} ({quickViewProduct.reviewCount} reviews)
                    </span>
                  </div>
                )}

                <div className="mt-4 flex items-baseline gap-3">
                  <span className="font-sans text-lg font-medium text-charcoal">
                    {formatINR(quickViewProduct.price)}
                  </span>
                  {quickViewProduct.originalPrice &&
                    quickViewProduct.originalPrice > quickViewProduct.price && (
                      <span className="font-sans text-sm text-charcoal/45 line-through">
                        {formatINR(quickViewProduct.originalPrice)}
                      </span>
                    )}
                </div>

                <p className="mt-4 font-sans text-[13.5px] leading-relaxed text-charcoal/78">
                  {quickViewProduct.description}
                </p>

                {/* Color Selection */}
                {quickViewProduct.colors?.length > 0 && (
                  <div className="mt-5">
                    <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-charcoal/60">
                      Finish:{' '}
                      <span className="font-medium text-charcoal">
                        {selectedColor}
                      </span>
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                      {quickViewProduct.colors.map((color) => {
                        const isSelected = selectedColor === color
                        return (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setSelectedColor(color)}
                            aria-label={`Select color ${color}`}
                            aria-pressed={isSelected}
                            title={color}
                            className={`flex h-7 w-7 cursor-pointer items-center justify-center border p-0.5 transition-colors ${
                              isSelected
                                ? 'border-deep-walnut'
                                : 'border-charcoal/20 hover:border-charcoal/50'
                            }`}
                          >
                            <span
                              className="block h-full w-full"
                              style={{
                                backgroundColor: COLOR_SWATCHES[color] || '#E4D5C2',
                              }}
                            />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                <dl className="mt-5 space-y-2 border-y border-charcoal/12 py-4 font-sans text-[12px]">
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.14em] text-charcoal/55">
                      Material
                    </dt>
                    <dd className="text-right text-charcoal">
                      {quickViewProduct.material}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.14em] text-charcoal/55">
                      Dimensions
                    </dt>
                    <dd className="text-right text-charcoal">
                      {quickViewProduct.dimensions}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 space-y-3">
                {/* Quantity + Wishlist */}
                <div className="flex items-center gap-3">
                  <div className="inline-flex h-11 items-center border border-charcoal/20">
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="inline-flex h-full w-10 cursor-pointer items-center justify-center text-charcoal transition-colors hover:bg-beige disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <span className="w-10 text-center font-sans text-[13px] font-medium text-charcoal">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="inline-flex h-full w-10 cursor-pointer items-center justify-center text-charcoal transition-colors hover:bg-beige disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(quickViewProduct)}
                    aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                    className={`inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 border px-4 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 ${
                      saved
                        ? 'border-deep-walnut bg-deep-walnut text-cream'
                        : 'border-charcoal/20 text-charcoal hover:border-charcoal'
                    }`}
                  >
                    <Heart
                      className="h-3.5 w-3.5"
                      strokeWidth={1.5}
                      fill={saved ? 'currentColor' : 'none'}
                    />
                    <span>{saved ? 'Saved' : 'Wishlist'}</span>
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleAdd}
                  className={`inline-flex h-12 w-full items-center justify-center gap-2.5 px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-300 ${
                    isOutOfStock
                      ? 'cursor-not-allowed border border-charcoal/15 bg-beige/40 text-charcoal/45'
                      : 'cursor-pointer bg-charcoal text-cream hover:bg-deep-walnut'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4" strokeWidth={1.45} />
                  <span>
                    {isOutOfStock
                      ? 'Currently Out of Stock'
                      : `Add to Cart — ${formatINR(quickViewProduct.price * quantity)}`}
                  </span>
                </button>

                {/* View Details */}
                <Link
                  to={`/product/${quickViewProduct.id}`}
                  onClick={closeQuickView}
                  className="group inline-flex h-10 w-full items-center justify-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/80 transition-colors hover:text-deep-walnut"
                >
                  <span>View Details</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.5}
                  />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
