import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, ShoppingBag, Trash2 } from 'lucide-react'
import { CartItem } from '../components/cart/CartItem'
import { CartRecommendations } from '../components/cart/CartRecommendations'
import { CartSummary } from '../components/cart/CartSummary'
import { EmptyCart } from '../components/cart/EmptyCart'
import { ShippingProgress } from '../components/cart/ShippingProgress'
import { Container } from '../components/common/Container'
import { useStore } from '../hooks/useStore'
import { formatINR } from '../utils/formatCurrency'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotals,
    updateCartQuantity,
    removeFromCart,
    savedItems,
    saveForLater,
    moveToCart,
    removeSavedItem,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useStore()

  const isEmpty = cartItems.length === 0

  return (
    <div className="bg-cream">
      {/* Breadcrumb */}
      <div className="border-b border-charcoal/10 bg-cream">
        <Container className="py-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.18em] text-charcoal/60"
          >
            <Link to="/" className="transition-colors hover:text-deep-walnut">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" strokeWidth={1.5} />
            <span className="text-charcoal">Shopping Cart</span>
          </nav>
        </Container>
      </div>

      {/* Main Cart Section */}
      <section className="py-12 sm:py-16 lg:py-20">
        <Container>
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="flex flex-col gap-3 border-b border-charcoal/12 pb-8 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
                Order Bag
              </p>
              <h1 className="mt-2 font-serif text-[2.45rem] font-normal leading-[1.08] text-charcoal sm:text-[3.1rem]">
                Your Shopping Cart
              </h1>
              <p className="mt-3 max-w-xl font-sans text-[14.5px] leading-relaxed text-charcoal/74">
                Thoughtfully selected pieces, ready to make your space feel like
                home.
              </p>
            </div>

            {!isEmpty && (
              <p className="font-sans text-[12px] uppercase tracking-[0.2em] text-charcoal/65">
                {cartCount} {cartCount === 1 ? 'Item' : 'Items'}
              </p>
            )}
          </motion.div>

          {/* Empty State OR Active Cart Layout */}
          {isEmpty ? (
            <div className="mt-10">
              <EmptyCart />
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-16">
              {/* Left: Free Shipping Progress + Cart Items */}
              <div className="lg:col-span-7 xl:col-span-8">
                <ShippingProgress
                  subtotal={cartTotals.subtotal}
                  threshold={cartTotals.freeShippingThreshold}
                  qualifies={cartTotals.qualifiesForFreeShipping}
                  amountRemaining={cartTotals.amountToFreeShipping}
                />

                <div className="mt-4">
                  <AnimatePresence initial={false}>
                    {cartItems.map((item) => (
                      <CartItem
                        key={item.variantKey}
                        item={item}
                        onUpdateQuantity={updateCartQuantity}
                        onRemove={removeFromCart}
                        onSaveForLater={saveForLater}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>

              {/* Right: Order Summary */}
              <div className="lg:col-span-5 xl:col-span-4">
                <CartSummary
                  totals={cartTotals}
                  appliedCoupon={appliedCoupon}
                  onApplyCoupon={applyCoupon}
                  onRemoveCoupon={removeCoupon}
                  itemCount={cartCount}
                />
              </div>
            </div>
          )}

          {/* Saved For Later Section */}
          {savedItems.length > 0 && (
            <div className="mt-16 border-t border-charcoal/12 pt-12">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                    Hold For Later
                  </p>
                  <h2 className="mt-1.5 font-serif text-[1.9rem] font-normal text-charcoal sm:text-[2.2rem]">
                    Saved Items ({savedItems.length})
                  </h2>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence initial={false}>
                  {savedItems.map((item) => {
                    const isOutOfStock = item.inStock === false
                    const variantLabel = [
                      item.selectedColor,
                      item.selectedMaterial,
                      item.selectedSize,
                    ]
                      .filter(Boolean)
                      .join(' · ')

                    return (
                      <motion.article
                        key={item.variantKey}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                        className="flex gap-4 border border-charcoal/12 bg-beige/25 p-4"
                      >
                        <Link
                          to={`/product/${item.id}`}
                          className="h-24 w-24 shrink-0 overflow-hidden bg-white"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <h3 className="truncate font-serif text-[1.2rem] text-charcoal">
                              <Link
                                to={`/product/${item.id}`}
                                className="hover:text-deep-walnut"
                              >
                                {item.name}
                              </Link>
                            </h3>
                            {variantLabel && (
                              <p className="mt-0.5 truncate font-sans text-[11px] text-charcoal/60">
                                {variantLabel}
                              </p>
                            )}
                            <p className="mt-1 font-sans text-[13px] font-medium text-charcoal">
                              {formatINR(item.price)}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center gap-3">
                            <button
                              type="button"
                              disabled={isOutOfStock}
                              onClick={() => moveToCart(item.variantKey)}
                              className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-deep-walnut transition-colors hover:text-charcoal disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
                              <span>{isOutOfStock ? 'Out of Stock' : 'Move to Cart'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => removeSavedItem(item.variantKey)}
                              aria-label={`Remove saved item ${item.name}`}
                              className="ml-auto inline-flex cursor-pointer items-center text-charcoal/50 transition-colors hover:text-deep-walnut"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                      </motion.article>
                    )
                  })}
                </AnimatePresence>
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* Recommendations */}
      <CartRecommendations cartItems={cartItems} />
    </div>
  )
}
