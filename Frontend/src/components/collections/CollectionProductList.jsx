import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import { useStore } from '../../hooks/useStore'
import { formatINR } from '../../utils/formatCurrency'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function CollectionProductList({ products }) {
  const { addToCart } = useStore()

  if (!products || products.length === 0) {
    return (
      <div className="border border-charcoal/12 bg-beige/30 px-6 py-20 text-center">
        <h3 className="font-serif text-3xl font-normal text-charcoal">
          Curated Pieces Coming Soon.
        </h3>
        <p className="mx-auto mt-3 max-w-md font-sans text-[14px] text-charcoal/70">
          This collection currently has no matching pieces in stock. Explore our
          complete catalog to discover timeless furniture.
        </p>
        <Link
          to="/shop"
          className="mt-8 inline-flex bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:bg-deep-walnut"
        >
          Shop All Furniture
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-12 sm:space-y-16">
      {products.map((product, index) => {
        const isOutOfStock = product.inStock === false
        const reversed = index % 2 === 1

        return (
          <motion.article
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ duration: 0.62, ease: EDITORIAL_EASE }}
            className="grid grid-cols-1 items-center gap-8 border-b border-charcoal/10 pb-12 last:border-b-0 last:pb-0 md:grid-cols-12 md:gap-12"
          >
            <Link
              to={`/product/${product.id}`}
              className={`group block aspect-square overflow-hidden bg-white md:col-span-5 ${
                reversed ? 'md:order-2' : 'md:order-1'
              }`}
            >
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05] ${
                  isOutOfStock ? 'opacity-75' : ''
                }`}
              />
            </Link>

            <div
              className={`md:col-span-7 ${
                reversed ? 'md:order-1 md:pr-6' : 'md:order-2 md:pl-6'
              }`}
            >
              <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                Piece {String(index + 1).padStart(2, '0')} &bull;{' '}
                {product.category}
              </p>

              <h3 className="mt-3 font-serif text-[2rem] font-normal leading-tight text-charcoal sm:text-[2.45rem]">
                <Link
                  to={`/product/${product.id}`}
                  className="transition-colors hover:text-deep-walnut"
                >
                  {product.name}
                </Link>
              </h3>

              <p className="mt-3 font-sans text-[16px] font-medium text-charcoal">
                {formatINR(product.price)}
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="ml-3 text-[13.5px] font-normal text-charcoal/45 line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                )}
              </p>

              <p className="mt-4 max-w-lg font-sans text-[14.5px] leading-[1.8] text-charcoal/76">
                {product.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => addToCart(product, 1)}
                  className={`inline-flex h-11 items-center justify-center gap-2 px-6 font-sans text-[11px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 ${
                    isOutOfStock
                      ? 'cursor-not-allowed border border-charcoal/15 bg-beige/40 text-charcoal/45'
                      : 'cursor-pointer bg-charcoal text-cream hover:bg-deep-walnut'
                  }`}
                >
                  <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.45} />
                  <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
                </button>

                <Link
                  to={`/product/${product.id}`}
                  className="group inline-flex h-11 items-center justify-center gap-2 border border-charcoal/25 px-6 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors duration-300 hover:border-charcoal"
                >
                  <span>View Product</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.5}
                  />
                </Link>
              </div>
            </div>
          </motion.article>
        )
      })}
    </div>
  )
}
