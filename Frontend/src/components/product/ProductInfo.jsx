import { motion } from 'framer-motion'
import {
  Check,
  Heart,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react'
import { formatINR, getDiscountPercent } from '../../utils/formatCurrency'
import { ColorSelector } from './ColorSelector'
import { MaterialSelector } from './MaterialSelector'
import { QuantitySelector } from './QuantitySelector'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function ProductInfo({
  product,
  selectedColor,
  onSelectColor,
  selectedMaterial,
  onSelectMaterial,
  selectedSize,
  onSelectSize,
  quantity,
  onQuantityChange,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  isSaved,
  averageRating,
  totalReviews,
  justAdded,
}) {
  const isOutOfStock = product.inStock === false || product.stockCount === 0
  const materialDelta = selectedMaterial?.priceDelta || 0
  const sizeDelta = selectedSize?.priceDelta || 0
  const unitPrice = Math.max(0, product.price + materialDelta + sizeDelta)
  const originalUnitPrice = product.originalPrice
    ? Math.max(0, product.originalPrice + materialDelta + sizeDelta)
    : null
  const discount = getDiscountPercent(unitPrice, originalUnitPrice)

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.72, delay: 0.08, ease: EDITORIAL_EASE }}
      className="flex flex-col"
    >
      {/* Category, SKU, Availability */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
          {product.category}
        </p>

        <div className="flex items-center gap-3 font-sans text-[10.5px] uppercase tracking-[0.16em]">
          <span className="text-charcoal/50">SKU: {product.sku}</span>
          <span
            className={`px-2.5 py-0.5 ${
              isOutOfStock
                ? 'bg-charcoal/10 text-charcoal/60'
                : 'bg-beige/70 text-deep-walnut'
            }`}
          >
            {isOutOfStock ? 'Out of Stock' : 'In Stock'}
          </span>
        </div>
      </div>

      {/* Title */}
      <h1 className="mt-3 font-serif text-[2.45rem] font-normal leading-[1.08] tracking-[-0.01em] text-charcoal sm:text-[3rem] xl:text-[3.35rem]">
        {product.name}
      </h1>

      {/* Rating & Review Count */}
      <a
        href="#reviews"
        className="mt-3 inline-flex w-fit items-center gap-2.5 transition-opacity hover:opacity-80"
      >
        <div
          className="flex items-center gap-0.5 text-walnut"
          aria-label={`${averageRating.toFixed(1)} out of 5 stars`}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className="h-3.5 w-3.5"
              strokeWidth={1.3}
              fill={i < Math.round(averageRating) ? 'currentColor' : 'none'}
            />
          ))}
        </div>
        <span className="font-sans text-[12.5px] text-charcoal/72">
          {averageRating.toFixed(1)} &bull; {totalReviews}{' '}
          {totalReviews === 1 ? 'review' : 'reviews'}
        </span>
      </a>

      {/* Pricing */}
      <div className="mt-5 flex flex-wrap items-baseline gap-3">
        <span className="font-sans text-[1.6rem] font-medium tracking-[0.01em] text-charcoal">
          {formatINR(unitPrice)}
        </span>
        {originalUnitPrice && originalUnitPrice > unitPrice && (
          <>
            <span className="font-sans text-[1rem] text-charcoal/45 line-through">
              {formatINR(originalUnitPrice)}
            </span>
            <span className="bg-deep-walnut px-2.5 py-0.5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-cream">
              Save {discount}%
            </span>
          </>
        )}
      </div>
      <p className="mt-1 font-sans text-[11.5px] text-charcoal/55">
        Inclusive of all taxes. Complimentary shipping on orders above ₹25,000.
      </p>

      {/* Description */}
      <p className="mt-6 max-w-xl font-sans text-[14.5px] leading-[1.78] text-charcoal/78">
        {product.description}
      </p>

      <div className="my-7 h-px w-full bg-charcoal/12" />

      {/* Customizations */}
      <div className="space-y-6">
        <ColorSelector
          options={product.colorOptions}
          selectedColor={selectedColor}
          onSelectColor={onSelectColor}
        />

        <MaterialSelector
          options={product.materialOptions}
          selectedMaterial={selectedMaterial}
          onSelectMaterial={onSelectMaterial}
        />

        {/* Conditional Size Selection */}
        {product.sizeOptions?.length > 0 && (
          <div>
            <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-charcoal/60">
              Size:{' '}
              <span className="font-medium text-charcoal">
                {selectedSize?.label}
              </span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {product.sizeOptions.map((size) => {
                const isSelected = selectedSize?.label === size.label
                return (
                  <button
                    key={size.label}
                    type="button"
                    onClick={() => onSelectSize(size)}
                    aria-pressed={isSelected}
                    className={`cursor-pointer border px-4 py-2.5 text-left transition-all duration-300 ${
                      isSelected
                        ? 'border-charcoal bg-charcoal text-cream'
                        : 'border-charcoal/20 text-charcoal hover:border-deep-walnut'
                    }`}
                  >
                    <span className="block font-sans text-[11.5px] font-medium tracking-[0.06em]">
                      {size.label}
                    </span>
                    <span
                      className={`mt-0.5 block font-sans text-[10px] ${
                        isSelected ? 'text-cream/75' : 'text-charcoal/55'
                      }`}
                    >
                      {size.dimensions}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <QuantitySelector
          quantity={quantity}
          maxStock={product.stockCount}
          onChange={onQuantityChange}
          disabled={isOutOfStock}
        />
      </div>

      {/* Purchase Actions */}
      <div className="mt-8 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => onAddToCart(unitPrice)}
            className={`inline-flex h-13 w-full items-center justify-center gap-2.5 px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-300 ${
              isOutOfStock
                ? 'cursor-not-allowed border border-charcoal/15 bg-beige/40 text-charcoal/45'
                : justAdded
                  ? 'cursor-pointer bg-deep-walnut text-cream'
                  : 'cursor-pointer bg-charcoal text-cream hover:bg-deep-walnut'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" strokeWidth={1.6} />
                <span>Added to Cart</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" strokeWidth={1.45} />
                <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => onBuyNow(unitPrice)}
            className={`inline-flex h-13 w-full items-center justify-center border px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-300 ${
              isOutOfStock
                ? 'cursor-not-allowed border-charcoal/15 text-charcoal/40'
                : 'cursor-pointer border-charcoal text-charcoal hover:bg-beige/60'
            }`}
          >
            Buy Now
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleWishlist}
          aria-pressed={isSaved}
          className={`inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 border px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-300 ${
            isSaved
              ? 'border-deep-walnut bg-deep-walnut text-cream'
              : 'border-charcoal/20 text-charcoal hover:border-deep-walnut hover:text-deep-walnut'
          }`}
        >
          <Heart
            className="h-4 w-4"
            strokeWidth={1.45}
            fill={isSaved ? 'currentColor' : 'none'}
          />
          <span>{isSaved ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
        </button>
      </div>

      {/* Subtle Trust Promises */}
      <div className="mt-8 grid grid-cols-1 gap-4 border-t border-charcoal/12 pt-6 sm:grid-cols-3">
        <div className="flex items-center gap-2.5 font-sans text-[12px] text-charcoal/72">
          <Truck className="h-4 w-4 shrink-0 text-deep-walnut" strokeWidth={1.35} />
          <span>White-Glove Delivery</span>
        </div>
        <div className="flex items-center gap-2.5 font-sans text-[12px] text-charcoal/72">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-deep-walnut"
            strokeWidth={1.35}
          />
          <span>10-Year Warranty</span>
        </div>
        <div className="flex items-center gap-2.5 font-sans text-[12px] text-charcoal/72">
          <RotateCcw
            className="h-4 w-4 shrink-0 text-deep-walnut"
            strokeWidth={1.35}
          />
          <span>14-Day Returns</span>
        </div>
      </div>
    </motion.div>
  )
}
