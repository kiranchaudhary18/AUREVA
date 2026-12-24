import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Minus, Plus, Trash2 } from 'lucide-react'
import { formatINR, getDiscountPercent } from '../../utils/formatCurrency'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
  onSaveForLater,
}) {
  const isOutOfStock = item.inStock === false
  const discount = getDiscountPercent(item.price, item.originalPrice)
  const lineTotal = item.price * item.quantity
  const maxStock = item.stockCount || 20
  const canDecrease = !isOutOfStock && item.quantity > 1
  const canIncrease = !isOutOfStock && item.quantity < maxStock

  const variantMeta = [
    item.selectedColor && { label: 'Color', value: item.selectedColor },
    item.selectedMaterial && { label: 'Material', value: item.selectedMaterial },
    item.selectedSize && { label: 'Size', value: item.selectedSize },
  ].filter(Boolean)

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
      className="flex flex-col gap-5 border-b border-charcoal/12 py-7 sm:flex-row sm:gap-6"
    >
      {/* Product Image */}
      <Link
        to={`/product/${item.id}`}
        aria-label={`View ${item.name}`}
        className="relative aspect-square w-full shrink-0 overflow-hidden bg-white sm:w-36 md:w-40"
      >
        <img
          src={item.image}
          alt={item.name}
          className={`h-full w-full object-cover transition-transform duration-500 hover:scale-[1.05] ${
            isOutOfStock ? 'opacity-65' : ''
          }`}
        />
        {isOutOfStock ? (
          <span className="absolute left-2.5 top-2.5 bg-charcoal/85 px-2 py-0.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-cream">
            Out of Stock
          </span>
        ) : discount > 0 ? (
          <span className="absolute left-2.5 top-2.5 bg-deep-walnut px-2 py-0.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-cream">
            &minus;{discount}%
          </span>
        ) : null}
      </Link>

      {/* Item Content */}
      <div className="flex flex-1 flex-col justify-between gap-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <p className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-walnut">
              {item.category}
            </p>
            <h3 className="mt-1 font-serif text-[1.45rem] font-normal leading-snug text-charcoal sm:text-[1.6rem]">
              <Link
                to={`/product/${item.id}`}
                className="transition-colors hover:text-deep-walnut"
              >
                {item.name}
              </Link>
            </h3>

            {/* Selected Variant Details */}
            {variantMeta.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-sans text-[12px] text-charcoal/70">
                {variantMeta.map((meta) => (
                  <span key={meta.label}>
                    <span className="text-charcoal/48">{meta.label}:</span>{' '}
                    <span className="text-charcoal">{meta.value}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Unit Price & Out-of-Stock Notice */}
            <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
              <span className="font-sans text-[13.5px] text-charcoal/80">
                {formatINR(item.price)}{' '}
                <span className="text-[11.5px] text-charcoal/48">each</span>
              </span>
              {item.originalPrice && item.originalPrice > item.price && (
                <span className="font-sans text-[12px] text-charcoal/45 line-through">
                  {formatINR(item.originalPrice)}
                </span>
              )}
            </div>

            {isOutOfStock && (
              <p className="mt-2 font-sans text-[12px] text-deep-walnut">
                Currently unavailable &mdash; excluded from your order total.
                Save for later or remove to proceed.
              </p>
            )}
          </div>

          {/* Line Total */}
          <div className="text-left sm:text-right">
            <motion.p
              key={lineTotal}
              initial={{ opacity: 0.5, y: -2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="font-sans text-[16px] font-medium tracking-[0.02em] text-charcoal"
            >
              {isOutOfStock ? '—' : formatINR(lineTotal)}
            </motion.p>
            {!isOutOfStock &&
              item.originalPrice &&
              item.originalPrice > item.price && (
                <p className="mt-0.5 font-sans text-[11.5px] text-deep-walnut">
                  Save {formatINR((item.originalPrice - item.price) * item.quantity)}
                </p>
              )}
          </div>
        </div>

        {/* Bottom Controls: Quantity, Save for Later, Remove */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          {/* Quantity Stepper */}
          <div className="inline-flex h-10 items-center border border-charcoal/20 bg-white">
            <button
              type="button"
              disabled={!canDecrease}
              onClick={() => onUpdateQuantity(item.variantKey, item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.name}`}
              className="inline-flex h-full w-9 cursor-pointer items-center justify-center text-charcoal transition-colors hover:bg-beige/50 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
            <span
              aria-live="polite"
              className="min-w-9 text-center font-sans text-[13px] font-medium text-charcoal"
            >
              {item.quantity}
            </span>
            <button
              type="button"
              disabled={!canIncrease}
              onClick={() => onUpdateQuantity(item.variantKey, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.name}`}
              className="inline-flex h-full w-9 cursor-pointer items-center justify-center text-charcoal transition-colors hover:bg-beige/50 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Save & Remove Links */}
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onSaveForLater(item.variantKey)}
              className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[11px] uppercase tracking-[0.16em] text-charcoal/70 transition-colors hover:text-deep-walnut"
            >
              <Heart className="h-3.5 w-3.5" strokeWidth={1.45} />
              <span>Save for Later</span>
            </button>

            <button
              type="button"
              onClick={() => onRemove(item.variantKey)}
              aria-label={`Remove ${item.name} from cart`}
              className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[11px] uppercase tracking-[0.16em] text-charcoal/58 transition-colors hover:text-deep-walnut"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.45} />
              <span>Remove</span>
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
