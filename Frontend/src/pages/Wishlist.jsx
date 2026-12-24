import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Container } from '../components/common/Container'
import { ErrorState } from '../components/common/ErrorState'
import { PageLoader } from '../components/common/PageLoader'
import { ProductSkeleton } from '../components/common/ProductSkeleton'
import { ClearWishlistModal } from '../components/wishlist/ClearWishlistModal'
import { EmptyWishlist } from '../components/wishlist/EmptyWishlist'
import { WishlistCard } from '../components/wishlist/WishlistCard'
import { WishlistHeader } from '../components/wishlist/WishlistHeader'
import { WishlistToolbar } from '../components/wishlist/WishlistToolbar'
import { ALL_PRODUCTS } from '../data/products'
import { useAuth } from '../hooks/useAuth'
import { useStore } from '../hooks/useStore'
import { normalizeProduct } from '../utils/apiAdapters'

export function Wishlist() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth()
  const {
    wishlistIds,
    backendWishlistItems,
    isWishlistLoading,
    wishlistError,
    retryWishlistSync,
    toggleWishlist,
    moveWishlistToCart,
    moveAllWishlistToCart,
    clearWishlist,
  } = useStore()

  const [sortBy, setSortBy] = useState('recent')
  const [addingKey, setAddingKey] = useState(null)
  const [removingKey, setRemovingKey] = useState(null)
  const [isMovingAll, setIsMovingAll] = useState(false)
  const [isClearModalOpen, setIsClearModalOpen] = useState(false)
  const [isClearing, setIsClearing] = useState(false)
  const [moveSummary, setMoveSummary] = useState(null)

  // Prefer live MongoDB wishlist items when authenticated; preserve guest lookup cleanly
  const savedProducts = useMemo(() => {
    if (Array.isArray(backendWishlistItems) && backendWishlistItems.length > 0) {
      return backendWishlistItems
        .map((item, idx) => {
          const normalized = normalizeProduct({
            id: item.productId,
            slug: item.slug,
            name: item.name,
            thumbnail: item.thumbnail,
            images: item.images,
            price: item.price,
            compareAtPrice: item.compareAtPrice,
            category: item.category,
            inStock: item.inStock,
            stock: item.stock,
          })
          return normalized
            ? { ...normalized, addedOrder: idx, addedAt: item.addedAt || '' }
            : null
        })
        .filter(Boolean)
    }

    // Guest mode: preserve original order stored in existing localStorage wishlistIds
    const productById = new Map()
    for (const p of ALL_PRODUCTS) {
      productById.set(p.id, p)
      if (p.slug) productById.set(p.slug, p)
    }

    return wishlistIds
      .map((id, idx) => {
        const match = productById.get(id)
        return match ? { ...match, addedOrder: idx } : null
      })
      .filter(Boolean)
  }, [backendWishlistItems, wishlistIds])

  const sortedProducts = useMemo(() => {
    const list = [...savedProducts]
    switch (sortBy) {
      case 'name-asc':
        list.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'price-asc':
        list.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        list.sort((a, b) => b.price - a.price)
        break
      case 'recent':
      default:
        list.sort((a, b) => {
          if (a.addedAt && b.addedAt) {
            return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
          }
          return b.addedOrder - a.addedOrder
        })
        break
    }
    return list
  }, [savedProducts, sortBy])

  const hasInStockItems = useMemo(
    () => savedProducts.some((p) => p.inStock !== false),
    [savedProducts],
  )

  const handleRemove = async (product) => {
    const key = product.slug || product.id
    if (removingKey === key) return
    setRemovingKey(key)
    try {
      await toggleWishlist(product)
    } finally {
      setRemovingKey(null)
    }
  }

  const handleAddToCart = async (product) => {
    const key = product.slug || product.id
    if (addingKey === key) return
    setAddingKey(key)
    try {
      await moveWishlistToCart(product)
    } finally {
      setAddingKey(null)
    }
  }

  const handleMoveAll = async () => {
    if (isMovingAll || savedProducts.length === 0) return
    setIsMovingAll(true)
    setMoveSummary(null)
    try {
      const summary = await moveAllWishlistToCart(savedProducts)
      setMoveSummary(summary)
    } finally {
      setIsMovingAll(false)
    }
  }

  const handleConfirmClear = async () => {
    if (isClearing) return
    setIsClearing(true)
    try {
      const result = await clearWishlist()
      if (result?.ok) {
        setIsClearModalOpen(false)
        setMoveSummary(null)
      }
    } finally {
      setIsClearing(false)
    }
  }

  if (isAuthLoading) {
    return <PageLoader label="Loading your wishlist..." />
  }

  // Authenticated users access Wishlist exclusively inside Account Dashboard
  if (isAuthenticated) {
    return <Navigate to="/account?tab=wishlist" replace />
  }

  return (
    <div className="min-h-[70vh] bg-cream">
      <WishlistHeader count={savedProducts.length} />

      <section className="py-14 sm:py-20 lg:py-24">
        <Container>
          {/* Move All Summary Banner */}
          <AnimatePresence>
            {moveSummary && (
              <motion.div
                role="status"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="relative mb-8 border border-walnut/35 bg-beige/45 px-5 py-4 pr-12 font-sans text-[13.5px] text-charcoal"
              >
                <p>
                  {moveSummary.movedCount > 0 ? (
                    <>
                      Moved{' '}
                      <span className="font-medium">
                        {moveSummary.movedCount}{' '}
                        {moveSummary.movedCount === 1 ? 'piece' : 'pieces'}
                      </span>{' '}
                      to your cart.
                    </>
                  ) : (
                    'No eligible in-stock pieces were moved to your cart.'
                  )}
                  {moveSummary.skippedCount > 0 && (
                    <>
                      {' '}
                      <span className="text-deep-walnut">
                        {moveSummary.skippedCount} kept in wishlist (
                        {moveSummary.skippedItems
                          .map((item) => item.name)
                          .join(', ')}
                        ).
                      </span>
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => setMoveSummary(null)}
                  aria-label="Dismiss summary"
                  className="absolute right-3.5 top-3.5 cursor-pointer text-charcoal/55 hover:text-charcoal"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {isWishlistLoading && savedProducts.length === 0 ? (
            <ProductSkeleton count={4} />
          ) : wishlistError && savedProducts.length === 0 ? (
            <ErrorState
              title="Could Not Load Wishlist"
              message={wishlistError}
              onRetry={retryWishlistSync}
            />
          ) : savedProducts.length === 0 ? (
            <EmptyWishlist />
          ) : (
            <>
              <WishlistToolbar
                count={savedProducts.length}
                sortBy={sortBy}
                onSortChange={setSortBy}
                onMoveAllToCart={handleMoveAll}
                isMovingAll={isMovingAll}
                hasInStockItems={hasInStockItems}
                onOpenClearModal={() => setIsClearModalOpen(true)}
                isClearing={isClearing}
              />

              <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7 xl:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {sortedProducts.map((product, index) => {
                    const key = product.slug || product.id
                    return (
                      <WishlistCard
                        key={key}
                        product={product}
                        index={index}
                        isAddingToCart={addingKey === key}
                        isRemoving={removingKey === key}
                        onAddToCart={handleAddToCart}
                        onRemove={handleRemove}
                      />
                    )
                  })}
                </AnimatePresence>
              </div>
            </>
          )}
        </Container>
      </section>

      <ClearWishlistModal
        isOpen={isClearModalOpen}
        count={savedProducts.length}
        isClearing={isClearing}
        onClose={() => setIsClearModalOpen(false)}
        onConfirm={handleConfirmClear}
      />
    </div>
  )
}
