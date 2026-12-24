import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, ShoppingBag, Trash2 } from 'lucide-react'
import { formatINR } from '../../utils/formatCurrency'

export function WishlistGrid({ products, onAddToCart, onRemove }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="border border-charcoal/12 bg-beige/20 p-6 sm:p-9"
    >
      <div className="border-b border-charcoal/12 pb-6">
        <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.22em] text-walnut">
          Curated Favorites
        </p>
        <h2 className="mt-1 font-serif text-[1.95rem] font-normal text-charcoal">
          My Wishlist ({products.length})
        </h2>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
            <Heart className="h-6 w-6" strokeWidth={1.25} />
          </div>
          <h3 className="mt-5 font-serif text-2xl font-normal text-charcoal">
            Your wishlist is empty.
          </h3>
          <p className="mt-2 max-w-sm font-sans text-[13.5px] text-charcoal/68">
            Save your favorite pieces as you browse to revisit them anytime.
          </p>
          <Link
            to="/shop"
            className="mt-7 inline-flex bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
          >
            Browse Furniture
          </Link>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {products.map((product) => {
              const isOutOfStock = product.inStock === false
              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3 }}
                  className="flex h-full flex-col border border-charcoal/12 bg-cream"
                >
                  <Link
                    to={`/product/${product.id}`}
                    className="relative aspect-square overflow-hidden bg-white"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className={`h-full w-full object-cover transition-transform duration-700 hover:scale-[1.05] ${
                        isOutOfStock ? 'opacity-70' : ''
                      }`}
                    />
                    <span
                      className={`absolute left-3 top-3 px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] ${
                        isOutOfStock
                          ? 'bg-charcoal/85 text-cream'
                          : 'bg-cream/92 text-deep-walnut'
                      }`}
                    >
                      {isOutOfStock ? 'Out of Stock' : 'In Stock'}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-walnut">
                      {product.category}
                    </p>
                    <h3 className="mt-1 font-serif text-[1.35rem] leading-snug text-charcoal">
                      <Link
                        to={`/product/${product.id}`}
                        className="transition-colors hover:text-deep-walnut"
                      >
                        {product.name}
                      </Link>
                    </h3>

                    <div className="mt-2 flex items-baseline gap-2.5">
                      <span className="font-sans text-[14px] font-medium text-charcoal">
                        {formatINR(product.price)}
                      </span>
                      {product.originalPrice &&
                        product.originalPrice > product.price && (
                          <span className="font-sans text-[12px] text-charcoal/45 line-through">
                            {formatINR(product.originalPrice)}
                          </span>
                        )}
                    </div>

                    <div className="mt-auto space-y-2.5 pt-5">
                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() => onAddToCart(product, 1)}
                        className={`inline-flex h-10 w-full items-center justify-center gap-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] transition-colors ${
                          isOutOfStock
                            ? 'cursor-not-allowed border border-charcoal/15 bg-beige/35 text-charcoal/45'
                            : 'cursor-pointer bg-charcoal text-cream hover:bg-deep-walnut'
                        }`}
                      >
                        <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.45} />
                        <span>{isOutOfStock ? 'Unavailable' : 'Add to Cart'}</span>
                      </button>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <Link
                          to={`/product/${product.id}`}
                          className="font-sans text-[11px] uppercase tracking-[0.16em] text-charcoal/75 transition-colors hover:text-deep-walnut"
                        >
                          View Product
                        </Link>
                        <button
                          type="button"
                          onClick={() => onRemove(product)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          className="inline-flex cursor-pointer items-center gap-1 font-sans text-[11px] uppercase tracking-[0.16em] text-charcoal/55 transition-colors hover:text-deep-walnut"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.45} />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              )
            })}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  )
}
