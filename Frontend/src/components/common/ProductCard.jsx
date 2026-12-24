import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react'
import { useStore } from '../../hooks/useStore'
import { formatINR, getDiscountPercent } from '../../utils/formatCurrency'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function ProductCard({
  product,
  index = 0,
  layout = 'grid',
  showRating = false,
}) {
  const { addToCart, toggleWishlist, isWishlisted, openQuickView } = useStore()
  const saved = isWishlisted(product.id)
  const discount = getDiscountPercent(product.price, product.originalPrice)
  const isOutOfStock = product.inStock === false

  if (layout === 'list') {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.2), ease: EDITORIAL_EASE }}
        className="group grid grid-cols-1 gap-6 border border-charcoal/10 bg-cream p-4 transition-colors duration-300 hover:border-charcoal/25 sm:grid-cols-12 sm:p-5"
      >
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-white sm:col-span-4 md:col-span-3">
          <Link
            to={`/product/${product.id}`}
            aria-label={`View ${product.name}`}
            className="block h-full w-full overflow-hidden focus:outline-none"
          >
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] ${
                isOutOfStock ? 'opacity-75' : ''
              }`}
            />
          </Link>

          <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
            {isOutOfStock ? (
              <span className="bg-charcoal/85 px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-cream">
                Out of Stock
              </span>
            ) : discount > 0 ? (
              <span className="bg-deep-walnut px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-cream">
                &minus;{discount}%
              </span>
            ) : product.isNew ? (
              <span className="bg-charcoal px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-cream">
                New
              </span>
            ) : null}
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col justify-between sm:col-span-8 md:col-span-9">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-walnut">
                  {product.category}
                  {product.materialType ? ` · ${product.materialType}` : ''}
                </p>
                <h3 className="mt-1.5 font-serif text-2xl font-normal text-charcoal sm:text-[1.85rem]">
                  <Link
                    to={`/product/${product.id}`}
                    className="transition-colors hover:text-deep-walnut"
                  >
                    {product.name}
                  </Link>
                </h3>
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                aria-pressed={saved}
                className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border transition-all duration-300 ${
                  saved
                    ? 'border-deep-walnut bg-deep-walnut text-cream'
                    : 'border-charcoal/18 bg-cream text-charcoal hover:border-charcoal'
                }`}
              >
                <Heart
                  className="h-[15px] w-[15px]"
                  strokeWidth={1.5}
                  fill={saved ? 'currentColor' : 'none'}
                />
              </button>
            </div>

            {showRating && product.rating && (
              <div className="mt-2.5 flex items-center gap-2">
                <div
                  className="flex items-center gap-0.5 text-walnut"
                  aria-label={`${product.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5"
                      strokeWidth={1.3}
                      fill={i < Math.round(product.rating) ? 'currentColor' : 'none'}
                    />
                  ))}
                </div>
                <span className="font-sans text-[12px] text-charcoal/65">
                  {product.rating.toFixed(1)} ({product.reviewCount})
                </span>
              </div>
            )}

            <p className="mt-3 max-w-xl font-sans text-[13.5px] leading-relaxed text-charcoal/74">
              {product.description}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-charcoal/10 pt-4">
            <div className="flex items-baseline gap-2.5">
              <span className="font-sans text-lg font-medium text-charcoal">
                {formatINR(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="font-sans text-[13px] text-charcoal/45 line-through">
                  {formatINR(product.originalPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => openQuickView(product)}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 border border-charcoal/20 px-4 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors duration-300 hover:border-charcoal hover:bg-beige/50"
              >
                <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Quick View</span>
              </button>
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => addToCart(product, 1)}
                className={`inline-flex h-10 items-center justify-center gap-2 px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 ${
                  isOutOfStock
                    ? 'cursor-not-allowed border border-charcoal/15 bg-beige/40 text-charcoal/45'
                    : 'cursor-pointer bg-charcoal text-cream hover:bg-deep-walnut'
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.45} />
                <span>{isOutOfStock ? 'Unavailable' : 'Add to Cart'}</span>
              </button>
            </div>
          </div>
        </div>
      </motion.article>
    )
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.58,
        delay: (index % 4) * 0.05,
        ease: EDITORIAL_EASE,
      }}
      className="group flex h-full flex-col"
    >
      {/* Image Surface */}
      <div className="relative aspect-square w-full overflow-hidden bg-white">
        <Link
          to={`/product/${product.id}`}
          aria-label={`View ${product.name}`}
          className="block h-full w-full overflow-hidden focus:outline-none"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] ${
              isOutOfStock ? 'opacity-75' : ''
            }`}
          />
        </Link>

        {/* Top Left Badge */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5 sm:left-3.5 sm:top-3.5">
          {isOutOfStock ? (
            <span className="bg-charcoal/85 px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-cream">
              Out of Stock
            </span>
          ) : discount > 0 ? (
            <span className="bg-deep-walnut px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-cream">
              &minus;{discount}%
            </span>
          ) : product.isNew ? (
            <span className="bg-charcoal px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-cream">
              New
            </span>
          ) : null}
        </div>

        {/* Top Right Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          className={`absolute right-3 top-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center border transition-all duration-300 sm:right-3.5 sm:top-3.5 ${
            saved
              ? 'border-deep-walnut bg-deep-walnut text-cream'
              : 'border-charcoal/12 bg-cream/90 text-charcoal hover:border-charcoal hover:bg-cream'
          }`}
        >
          <Heart
            className="h-[15px] w-[15px]"
            strokeWidth={1.5}
            fill={saved ? 'currentColor' : 'none'}
          />
        </button>

        {/* Quick View Slide-Up Trigger */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 transition-all duration-300 sm:inset-x-3.5 sm:bottom-3.5 lg:translate-y-3 lg:opacity-0 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 lg:group-hover:translate-y-0 lg:group-hover:opacity-100">
          <button
            type="button"
            onClick={() => openQuickView(product)}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 bg-cream/95 px-3 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors duration-300 hover:bg-charcoal hover:text-cream"
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Quick View</span>
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col pt-4">
        <p className="font-sans text-[10.5px] uppercase tracking-[0.18em] text-walnut">
          {product.category}
        </p>
        <h3 className="mt-1 font-serif text-[1.25rem] font-normal leading-snug text-charcoal sm:text-[1.36rem]">
          <Link
            to={`/product/${product.id}`}
            className="transition-colors hover:text-deep-walnut"
          >
            {product.name}
          </Link>
        </h3>

        {showRating && product.rating && (
          <div className="mt-1.5 flex items-center gap-1.5">
            <div
              className="flex items-center gap-0.5 text-walnut"
              aria-label={`${product.rating} out of 5 stars`}
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="h-3 w-3"
                  strokeWidth={1.3}
                  fill={i < Math.round(product.rating) ? 'currentColor' : 'none'}
                />
              ))}
            </div>
            <span className="font-sans text-[11.5px] text-charcoal/58">
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>
        )}

        {/* Pricing */}
        <div className="mt-2 flex items-baseline gap-2.5">
          <span className="font-sans text-[14px] font-medium tracking-[0.02em] text-charcoal">
            {formatINR(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="font-sans text-[12.5px] text-charcoal/45 line-through">
              {formatINR(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        <div className="mt-auto pt-4">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addToCart(product, 1)}
            className={`inline-flex w-full items-center justify-center gap-2 border px-4 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] transition-all duration-300 ${
              isOutOfStock
                ? 'cursor-not-allowed border-charcoal/15 bg-beige/35 text-charcoal/45'
                : 'cursor-pointer border-charcoal/20 bg-transparent text-charcoal hover:border-charcoal hover:bg-charcoal hover:text-cream'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.45} />
            <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </motion.article>
  )
}
