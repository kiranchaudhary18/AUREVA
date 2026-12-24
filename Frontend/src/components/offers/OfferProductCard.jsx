import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import { useStore } from '../../hooks/useStore'
import { formatINR, getDiscountPercent } from '../../utils/formatCurrency'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function OfferProductCard({ product, index = 0 }) {
  const { addToCart } = useStore()
  const isOutOfStock = product.inStock === false
  const hasGenuineDiscount =
    Boolean(product.originalPrice) && product.originalPrice > product.price
  const discountPercent = hasGenuineDiscount
    ? getDiscountPercent(product.price, product.originalPrice)
    : 0

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.52,
        delay: (index % 4) * 0.05,
        ease: EDITORIAL_EASE,
      }}
      className="group flex h-full flex-col border border-charcoal/10 bg-cream transition-colors duration-300 hover:border-walnut/50"
    >
      {/* Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-white">
        <Link
          to={`/product/${product.id}`}
          aria-label={`View details for ${product.name}`}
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
            <span className="bg-charcoal/85 px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-cream">
              Out of Stock
            </span>
          ) : discountPercent > 0 ? (
            <span className="bg-deep-walnut px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-cream">
              &minus;{discountPercent}%
            </span>
          ) : null}
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-5">
        <p className="font-sans text-[10.5px] uppercase tracking-[0.18em] text-walnut">
          {product.category}
        </p>

        <h3 className="mt-1.5 font-serif text-[1.35rem] font-normal leading-snug text-charcoal">
          <Link
            to={`/product/${product.id}`}
            className="transition-colors hover:text-deep-walnut"
          >
            {product.name}
          </Link>
        </h3>

        {/* Honest catalog pricing — never fabricates campaign discounts */}
        <div className="mt-2.5 flex items-baseline gap-2.5">
          <span className="font-sans text-[15px] font-medium text-charcoal">
            {formatINR(product.price)}
          </span>
          {hasGenuineDiscount && (
            <span className="font-sans text-[12.5px] text-charcoal/45 line-through">
              {formatINR(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-auto flex flex-col gap-2.5 pt-5">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addToCart(product, 1)}
            className={`inline-flex h-10 w-full items-center justify-center gap-2 border px-4 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 ${
              isOutOfStock
                ? 'cursor-not-allowed border-charcoal/15 bg-beige/35 text-charcoal/45'
                : 'cursor-pointer border-charcoal bg-charcoal text-cream hover:border-deep-walnut hover:bg-deep-walnut'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.45} />
            <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>

          <Link
            to={`/product/${product.id}`}
            className="group/link inline-flex h-9 w-full items-center justify-center gap-1.5 border border-charcoal/20 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors duration-300 hover:border-walnut hover:text-deep-walnut"
          >
            <span>View Details</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}
