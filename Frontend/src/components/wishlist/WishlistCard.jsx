import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Heart, ShoppingBag } from 'lucide-react'
import { formatINR, getDiscountPercent } from '../../utils/formatCurrency'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function WishlistCard({
  product,
  index = 0,
  isAddingToCart = false,
  isRemoving = false,
  onAddToCart,
  onRemove,
}) {
  const isOutOfStock = product.inStock === false
  const hasDiscount =
    product.originalPrice && product.originalPrice > product.price
  const discount = hasDiscount
    ? getDiscountPercent(product.price, product.originalPrice)
    : 0
  const productUrl = `/product/${product.slug || product.id}`

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -6 }}
      transition={{
        duration: 0.42,
        delay: Math.min((index % 4) * 0.05, 0.18),
        ease: EDITORIAL_EASE,
      }}
      className="group flex h-full flex-col border border-charcoal/10 bg-cream transition-colors duration-300 hover:border-walnut/50"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-white sm:aspect-square">
        <Link
          to={productUrl}
          aria-label={`View details for ${product.name}`}
          className="block h-full w-full overflow-hidden"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] ${
              isOutOfStock ? 'opacity-65' : ''
            }`}
          />
        </Link>

        {/* Top-Left Status / Discount Badge */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1.5 sm:left-3.5 sm:top-3.5">
          <span
            className={`px-2 py-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.16em] sm:px-2.5 sm:py-1 sm:text-[9.5px] ${
              isOutOfStock
                ? 'bg-charcoal/85 text-cream'
                : 'bg-cream/95 text-deep-walnut'
            }`}
          >
            {isOutOfStock ? 'Out of Stock' : 'In Stock'}
          </span>
          {!isOutOfStock && discount > 0 && (
            <span className="w-fit bg-deep-walnut px-2 py-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.16em] text-cream sm:px-2.5 sm:py-1 sm:text-[9.5px]">
              &minus;{discount}%
            </span>
          )}
        </div>

        {/* Top-Right Remove Heart Button */}
        <button
          type="button"
          disabled={isRemoving}
          onClick={() => onRemove(product)}
          aria-label={`Remove ${product.name} from wishlist`}
          title="Remove from wishlist"
          className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-deep-walnut bg-deep-walnut text-cream transition-all duration-300 hover:bg-charcoal hover:border-charcoal disabled:opacity-60 sm:right-3.5 sm:top-3.5 sm:h-9 sm:w-9"
        >
          {isRemoving ? (
            <span className="h-3 w-3 animate-spin rounded-full border border-cream/35 border-t-cream" />
          ) : (
            <Heart
              className="h-3.5 w-3.5 sm:h-[15px] sm:w-[15px]"
              strokeWidth={1.5}
              fill="currentColor"
            />
          )}
        </button>
      </div>

      {/* Product Copy & Actions */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <p className="font-sans text-[9.5px] uppercase tracking-[0.2em] text-walnut sm:text-[10px]">
          {product.category || 'Furniture'}
        </p>

        <h3 className="mt-1 line-clamp-2 font-serif text-[1.1rem] font-normal leading-snug text-charcoal sm:text-[1.35rem]">
          <Link
            to={productUrl}
            className="transition-colors hover:text-deep-walnut"
          >
            {product.name}
          </Link>
        </h3>

        {/* Price */}
        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <span className="font-sans text-[13.5px] font-medium tracking-[0.02em] text-charcoal sm:text-[14.5px]">
            {formatINR(product.price)}
          </span>
          {hasDiscount && (
            <span className="font-sans text-[11.5px] text-charcoal/45 line-through sm:text-[12.5px]">
              {formatINR(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Actions aligned cleanly at bottom */}
        <div className="mt-auto space-y-2.5 pt-4 sm:pt-5">
          <button
            type="button"
            disabled={isOutOfStock || isAddingToCart || isRemoving}
            onClick={() => onAddToCart(product)}
            className={`inline-flex h-10 w-full items-center justify-center gap-2 font-sans text-[10px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 sm:text-[10.5px] ${
              isOutOfStock
                ? 'cursor-not-allowed border border-charcoal/14 bg-beige/40 text-charcoal/45'
                : 'cursor-pointer bg-charcoal text-cream hover:bg-deep-walnut disabled:opacity-70'
            }`}
          >
            {isAddingToCart ? (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border border-cream/35 border-t-cream" />
            ) : (
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.45} />
            )}
            <span>
              {isOutOfStock
                ? 'Unavailable'
                : isAddingToCart
                  ? 'Adding...'
                  : 'Add to Cart'}
            </span>
          </button>

          <Link
            to={productUrl}
            className="group/link inline-flex w-full items-center justify-center gap-1.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal/72 transition-colors hover:text-deep-walnut sm:text-[10.5px]"
          >
            <span>View Details</span>
            <ArrowRight
              className="h-3 w-3 transition-transform duration-300 group-hover/link:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}
