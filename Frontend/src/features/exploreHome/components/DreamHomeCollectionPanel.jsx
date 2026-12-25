import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Box,
  CheckCircle2,
  ClipboardCheck,
  Home,
  ImageOff,
  Minus,
  Palette,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { InlineLoader } from '../../../components/common/InlineLoader'
import { useStore } from '../../../hooks/useStore'
import { formatINR } from '../../../utils/formatCurrency'
import {
  buildBulkAddPayload,
  buildDreamHomeSummary,
  checkCustomizationPurchasability,
  resolveItemPriceAndStock,
} from '../constants/dreamHomeConfig'
import { findAssetForProductSlug } from '../constants/roomProductMapping'
import { ROOM_CAMERA_CONFIG, ROOM_NAV_ORDER } from '../constants/roomCameraConfig'
import { useDreamHomeCollection } from '../context/DreamHomeCollectionContext'
import { DreamHomeReviewModal } from './DreamHomeReviewModal'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

/**
 * Complete Multi-Room "My Dream Home" collection panel (Step 15).
 * Integrates directly with the existing AUREVA Cart (POST /api/cart/bulk-add
 * for authenticated users, existing guest cart persistence for guests).
 * Never creates a duplicate cart or checkout system.
 */
export function DreamHomeCollectionPanel({
  isOpen,
  selectedHomeType = null,
  exploredRooms = [],
  onClose,
  onNavigateToRoom,
  onEditInRoom,
  onStartFinalTour,
}) {
  const prefersReducedMotion = useReducedMotion()
  const { bulkAddToCart, showToast } = useStore()
  const {
    items,
    liveProducts,
    productErrors,
    isHydrating,
    totalProducts,
    totalQuantity,
    removeItem,
    updateQuantity,
    updateVariant,
    clearCollection,
    refreshLiveProducts,
  } = useDreamHomeCollection()

  const [isAddingAll, setIsAddingAll] = useState(false)
  const [batchResult, setBatchResult] = useState(null)
  const [failedEntryKeys, setFailedEntryKeys] = useState([])
  const [isReviewOpen, setIsReviewOpen] = useState(false)
  const [confirmingClear, setConfirmingClear] = useState(false)
  const batchLockRef = useRef(false)

  useEffect(() => {
    if (isOpen && items.length > 0) {
      refreshLiveProducts()
    }
    if (!isOpen) {
      setBatchResult(null)
      setFailedEntryKeys([])
      setIsReviewOpen(false)
    }
  }, [isOpen]) // eslint-disable-line react-hooks/exhaustive-deps

  const summary = useMemo(
    () => buildDreamHomeSummary(items, liveProducts, ROOM_CAMERA_CONFIG, ROOM_NAV_ORDER),
    [items, liveProducts],
  )

  const handleEditItem = (item) => {
    const asset = findAssetForProductSlug(item.productSlug)
    if (asset && onEditInRoom) {
      onEditInRoom(asset)
      onClose?.()
      return
    }
    if (item.roomId && onNavigateToRoom) {
      onNavigateToRoom(item.roomId)
      onClose?.()
    }
  }

  const handleAddItemsToCart = async (targetItems) => {
    if (targetItems.length === 0 || batchLockRef.current) return
    batchLockRef.current = true
    setIsAddingAll(true)
    setBatchResult(null)

    try {
      const { products: freshProducts = {} } =
        (await refreshLiveProducts(targetItems.map((i) => i.productSlug || i.productId))) || {}

      const mergedLookup = { ...liveProducts, ...freshProducts }
      const { payload, invalid } = buildBulkAddPayload(targetItems, mergedLookup)

      const result = await bulkAddToCart(payload, mergedLookup)

      if (!result?.ok) {
        setBatchResult({
          added: [],
          issues: [
            ...invalid,
            {
              name: 'Cart Sync',
              reason: result?.error || 'Unable to add items to your cart right now.',
            },
          ],
        })
        setFailedEntryKeys(targetItems.map((i) => i.entryKey))
        showToast('Could not add items to cart. Please try again.')
        return
      }

      const added = result.addedItems || []
      const issues = [
        ...invalid,
        ...(result.unavailableItems || []),
        ...(result.validationErrors || []),
      ]

      const failedNames = new Set(
        issues.map((i) => String(i.productId || i.name || '').toLowerCase()),
      )
      const nextFailedKeys = targetItems
        .filter((item) => {
          const prod = mergedLookup[item.productSlug] || mergedLookup[item.productId]
          const pid = String(prod?.mongoId || item.productId || '').toLowerCase()
          const nm = String(prod?.name || item.productSlug || '').toLowerCase()
          return failedNames.has(pid) || failedNames.has(nm)
        })
        .map((i) => i.entryKey)

      setBatchResult({ added, issues, mode: result.mode })
      setFailedEntryKeys(nextFailedKeys)

      if (added.length > 0 && issues.length === 0) {
        showToast(`Added ${added.length} item(s) from My Dream Home to your cart`)
      } else if (added.length > 0 && issues.length > 0) {
        showToast(`Added ${added.length} item(s); ${issues.length} need attention`)
      } else {
        showToast('No eligible items could be added to your cart')
      }
    } finally {
      batchLockRef.current = false
      setIsAddingAll(false)
    }
  }

  const handleAddAllToCart = () => handleAddItemsToCart(items)

  const handleRetryFailed = () => {
    const failedSet = new Set(failedEntryKeys)
    const retryList = items.filter((item) => failedSet.has(item.entryKey))
    if (retryList.length === 0) {
      setFailedEntryKeys([])
      return
    }
    handleAddItemsToCart(retryList)
  }

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            key="dream-home-panel"
            role="dialog"
            aria-modal="false"
            aria-label="My Dream Home Collection"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            className="pointer-events-auto flex max-h-[82dvh] w-full flex-col overflow-hidden border border-charcoal/16 bg-cream/97 shadow-[0_22px_60px_rgba(41,37,31,0.2)] backdrop-blur-md sm:max-h-[calc(100dvh-195px)] sm:w-[420px] lg:w-[460px]"
          >
            {/* Header */}
            <div className="shrink-0 border-b border-charcoal/12 px-5 pb-4 pt-2.5 sm:pt-4">
              <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-charcoal/18 sm:hidden" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-sans text-[9.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                    Multi-Room Collection
                  </p>
                  <h2 className="mt-0.5 font-serif text-[1.6rem] font-normal leading-tight text-charcoal">
                    My Dream Home
                  </h2>
                  <p className="mt-1 font-sans text-[12px] text-charcoal/68">
                    Bring every room together. Create a home that reflects your style.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close My Dream Home collection"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal hover:border-charcoal"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="border border-charcoal/12 bg-beige/30 px-6 py-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center border border-walnut/40 bg-cream text-deep-walnut">
                    <Sparkles className="h-5 w-5" strokeWidth={1.35} />
                  </div>
                  <h3 className="mt-4 font-serif text-[1.4rem] font-normal text-charcoal">
                    Your collection is empty.
                  </h3>
                  <p className="mx-auto mt-2 max-w-xs font-sans text-[13px] leading-relaxed text-charcoal/68">
                    Explore each room and select &ldquo;Add to My Dream Home&rdquo;
                    on any piece to plan your complete home.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {isHydrating && Object.keys(liveProducts).length === 0 && (
                    <div className="py-6">
                      <InlineLoader label="Fetching live prices..." />
                    </div>
                  )}

                  {/* Room-Wise Collection Summary Pills */}
                  {summary.groups.length > 0 && (
                    <div className="border border-charcoal/12 bg-white p-3.5">
                      <p className="font-sans text-[9.5px] font-semibold uppercase tracking-[0.2em] text-walnut">
                        Room-Wise Estimate
                      </p>
                      <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {summary.groups.map((g) => (
                          <button
                            key={g.roomId}
                            type="button"
                            onClick={() => {
                              onNavigateToRoom?.(g.roomId)
                              onClose?.()
                            }}
                            className="flex cursor-pointer items-center justify-between border border-charcoal/12 bg-cream/60 px-2.5 py-1.5 text-left font-sans text-[11px] transition-colors hover:border-deep-walnut"
                          >
                            <span className="truncate text-charcoal">
                              {g.label} ({g.itemCount})
                            </span>
                            <span className="ml-2 shrink-0 font-medium text-deep-walnut">
                              {formatINR(g.estimatedSubtotal)}
                            </span>
                          </button>
                        ))}
                      </div>
                      <p className="mt-2 font-sans text-[10px] text-charcoal/55">
                        Estimated values only until validated against live database prices &amp; stock in Cart.
                      </p>
                    </div>
                  )}

                  {/* Cart Confirmation / Partial Failure Feedback */}
                  {batchResult && (
                    <div
                      role="status"
                      className={`border px-4 py-3 font-sans text-[12px] ${
                        batchResult.issues.length > 0
                          ? 'border-deep-walnut/40 bg-beige/55 text-deep-walnut'
                          : 'border-walnut/45 bg-beige/35 text-charcoal'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {batchResult.issues.length > 0 ? (
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
                        ) : (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-deep-walnut" strokeWidth={1.5} />
                        )}
                        <div className="space-y-2">
                          {batchResult.added.length > 0 && (
                            <p className="font-medium text-charcoal">
                              Added {batchResult.added.length} item(s) to your AUREVA cart.
                            </p>
                          )}
                          {batchResult.issues.length > 0 && (
                            <div>
                              <p className="font-medium">
                                {batchResult.issues.length} item(s) need attention (kept in collection):
                              </p>
                              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11.5px]">
                                {batchResult.issues.map((issue, idx) => (
                                  <li key={`${issue.name || issue.productId}-${idx}`}>
                                    {issue.name || 'Item'}: {issue.reason}
                                  </li>
                                ))}
                              </ul>
                              {failedEntryKeys.length > 0 && (
                                <button
                                  type="button"
                                  disabled={isAddingAll}
                                  onClick={handleRetryFailed}
                                  className="mt-2 inline-flex cursor-pointer items-center border border-deep-walnut/50 bg-cream px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-deep-walnut hover:border-deep-walnut hover:bg-white disabled:opacity-50"
                                >
                                  Retry Failed ({failedEntryKeys.length})
                                </button>
                              )}
                            </div>
                          )}
                          <div className="flex flex-wrap gap-2 pt-0.5">
                            <Link
                              to="/cart"
                              className="inline-flex h-8 items-center gap-1.5 bg-charcoal px-3 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-cream hover:bg-deep-walnut"
                            >
                              <ShoppingBag className="h-3 w-3" strokeWidth={1.5} />
                              <span>View Cart</span>
                            </Link>
                            <button
                              type="button"
                              onClick={onClose}
                              className="inline-flex h-8 cursor-pointer items-center border border-charcoal/20 bg-white px-3 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-charcoal hover:border-charcoal"
                            >
                              Continue Exploring
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Room-Grouped Collection List */}
                  {summary.groups.map((group) => (
                    <section key={group.roomId} className="space-y-3">
                      <div className="flex items-center justify-between border-b border-charcoal/12 pb-2">
                        <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
                          {group.label} ({group.itemCount}) &bull;{' '}
                          <span className="text-charcoal/70">
                            {formatINR(group.estimatedSubtotal)} est.
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            onNavigateToRoom?.(group.roomId)
                            onClose?.()
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-deep-walnut hover:underline"
                        >
                          <Home className="h-3 w-3" strokeWidth={1.5} />
                          <span>Visit Room</span>
                        </button>
                      </div>

                      <ul className="divide-y divide-charcoal/10">
                        <AnimatePresence mode="popLayout" initial={false}>
                          {group.entries.map((item) => {
                            const slugKey = item.productSlug || item.productId
                            const product = liveProducts[slugKey]
                            const errText = productErrors[slugKey]
                            const { price, stock, inStock, variantMissing } =
                              resolveItemPriceAndStock(product, item)
                            const purchasability = checkCustomizationPurchasability(item, product)
                            const maxQty = stock > 0 ? Math.min(20, stock) : 20
                            const variantLabel = [
                              item.selectedColor,
                              item.selectedMaterial,
                            ]
                              .filter(Boolean)
                              .join(' · ')

                            return (
                              <motion.li
                                key={item.entryKey}
                                layout={!prefersReducedMotion}
                                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={prefersReducedMotion ? undefined : { opacity: 0, x: 14 }}
                                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                                className="flex gap-3 py-3.5"
                              >
                                <div className="h-18 w-18 shrink-0 overflow-hidden border border-charcoal/10 bg-white">
                                  {product?.image ? (
                                    <img
                                      src={product.image}
                                      alt={product.name}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-beige/30 text-charcoal/40">
                                      <ImageOff className="h-4 w-4" strokeWidth={1.4} />
                                    </div>
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="truncate font-serif text-[1.12rem] text-charcoal">
                                      {product?.name || item.productSlug}
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => removeItem(item.entryKey)}
                                      aria-label={`Remove ${product?.name || item.productSlug}`}
                                      className="shrink-0 cursor-pointer text-charcoal/45 transition-colors hover:text-deep-walnut"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                                    </button>
                                  </div>

                                  {variantLabel && (
                                    <p className="mt-0.5 truncate font-sans text-[11px] text-charcoal/62">
                                      {variantLabel}
                                    </p>
                                  )}

                                  {(variantMissing || purchasability.notice) && (
                                    <p className="mt-1 font-sans text-[10px] leading-snug text-deep-walnut">
                                      {purchasability.notice || 'Selected variant unavailable.'}
                                    </p>
                                  )}

                                  {product?.colorOptions?.length > 1 && (
                                    <div className="mt-1.5 flex flex-wrap gap-1">
                                      {product.colorOptions.map((c) => {
                                        const active = item.selectedColor === c.name
                                        return (
                                          <button
                                            key={c.name}
                                            type="button"
                                            title={c.name}
                                            aria-label={`Change color to ${c.name}`}
                                            onClick={() =>
                                              updateVariant(item.entryKey, {
                                                selectedColor: c.name,
                                              })
                                            }
                                            className={`h-4 w-4 cursor-pointer rounded-full border transition-transform ${
                                              active
                                                ? 'scale-110 border-deep-walnut ring-1 ring-deep-walnut'
                                                : 'border-charcoal/25'
                                            }`}
                                            style={{ backgroundColor: c.hex || '#D6C6B2' }}
                                          />
                                        )
                                      })}
                                    </div>
                                  )}

                                  <div className="mt-2.5 flex items-center justify-between gap-2">
                                    <div className="inline-flex h-7 items-center border border-charcoal/18 bg-white">
                                      <button
                                        type="button"
                                        disabled={item.quantity <= 1}
                                        onClick={() =>
                                          updateQuantity(item.entryKey, item.quantity - 1)
                                        }
                                        aria-label="Decrease quantity"
                                        className="inline-flex h-full w-6 cursor-pointer items-center justify-center text-charcoal disabled:opacity-35"
                                      >
                                        <Minus className="h-3 w-3" />
                                      </button>
                                      <span className="w-6 text-center font-sans text-[11px] font-medium text-charcoal">
                                        {item.quantity}
                                      </span>
                                      <button
                                        type="button"
                                        disabled={product && !inStock ? true : item.quantity >= maxQty}
                                        onClick={() =>
                                          updateQuantity(item.entryKey, item.quantity + 1)
                                        }
                                        aria-label="Increase quantity"
                                        className="inline-flex h-full w-6 cursor-pointer items-center justify-center text-charcoal disabled:opacity-35"
                                      >
                                        <Plus className="h-3 w-3" />
                                      </button>
                                    </div>

                                    <div className="text-right">
                                      {product ? (
                                        <>
                                          <p className="font-sans text-[12.5px] font-medium text-charcoal">
                                            {formatINR(price * item.quantity)}
                                          </p>
                                          <p
                                            className={`font-sans text-[9.5px] font-medium uppercase tracking-[0.12em] ${
                                              inStock ? 'text-charcoal/55' : 'text-deep-walnut'
                                            }`}
                                          >
                                            {inStock ? 'In Stock' : 'Out of Stock'}
                                          </p>
                                        </>
                                      ) : (
                                        <p className="font-sans text-[11px] text-deep-walnut">
                                          {errText ? 'Price unavailable' : 'Loading...'}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  {/* Quick Item Actions */}
                                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleEditItem(item)}
                                      className="inline-flex cursor-pointer items-center gap-1 border border-charcoal/16 bg-white px-2 py-1 font-sans text-[9px] font-medium uppercase tracking-[0.12em] text-charcoal hover:border-deep-walnut hover:text-deep-walnut"
                                    >
                                      <Palette className="h-2.5 w-2.5" strokeWidth={1.6} />
                                      <span>Edit</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleEditItem(item)}
                                      className="inline-flex cursor-pointer items-center gap-1 border border-charcoal/16 bg-white px-2 py-1 font-sans text-[9px] font-medium uppercase tracking-[0.12em] text-charcoal hover:border-deep-walnut hover:text-deep-walnut"
                                    >
                                      <Box className="h-2.5 w-2.5" strokeWidth={1.6} />
                                      <span>3D Room</span>
                                    </button>
                                    <Link
                                      to={`/product/${item.productSlug}`}
                                      className="inline-flex items-center gap-1 border border-charcoal/16 bg-white px-2 py-1 font-sans text-[9px] font-medium uppercase tracking-[0.12em] text-charcoal hover:border-charcoal"
                                    >
                                      <span>Product</span>
                                      <ArrowUpRight className="h-2.5 w-2.5" strokeWidth={1.6} />
                                    </Link>
                                  </div>
                                </div>
                              </motion.li>
                            )
                          })}
                        </AnimatePresence>
                      </ul>
                    </section>
                  ))}

                  {confirmingClear ? (
                    <div className="flex flex-wrap items-center gap-2 border border-deep-walnut/35 bg-beige/40 px-3 py-2 font-sans text-[11px] text-deep-walnut">
                      <span>Clear all items from My Dream Home?</span>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmingClear(false)
                          clearCollection()
                          setBatchResult(null)
                          setFailedEntryKeys([])
                          showToast('Cleared My Dream Home collection')
                        }}
                        className="cursor-pointer bg-deep-walnut px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-charcoal"
                      >
                        Confirm Clear
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingClear(false)}
                        className="cursor-pointer border border-charcoal/20 bg-white px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.14em] text-charcoal"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingClear(true)}
                      className="cursor-pointer font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-charcoal/55 underline-offset-4 transition-colors hover:text-deep-walnut hover:underline"
                    >
                      Clear Entire Collection
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Sticky Summary & Actions Footer */}
            <div className="shrink-0 space-y-3 border-t border-charcoal/12 bg-cream px-5 py-4">
              {items.length > 0 && (
                <div className="space-y-1 font-sans text-[12px]">
                  <div className="flex justify-between text-charcoal/65">
                    <span>
                      {totalProducts} {totalProducts === 1 ? 'product' : 'products'} &bull;{' '}
                      {totalQuantity} qty &bull; {summary.roomCount}{' '}
                      {summary.roomCount === 1 ? 'room' : 'rooms'}
                    </span>
                    {summary.unpricedCount > 0 && (
                      <span className="text-deep-walnut">
                        {summary.unpricedCount} unavailable
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline justify-between border-t border-charcoal/10 pt-2">
                    <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-charcoal/75">
                      Estimated Total
                    </span>
                    <motion.span
                      key={summary.estimatedTotal}
                      initial={prefersReducedMotion ? false : { opacity: 0.6, y: -3 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22 }}
                      className="font-serif text-[1.5rem] font-normal text-charcoal"
                    >
                      {summary.pricedCount > 0
                        ? formatINR(summary.estimatedTotal)
                        : 'Unavailable'}
                    </motion.span>
                  </div>
                  <p className="font-sans text-[10px] text-charcoal/55">
                    Estimate only — final pricing &amp; stock are verified on the server in Cart.
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                {items.length > 0 && (
                  <>
                    {onStartFinalTour && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose?.()
                          onStartFinalTour()
                        }}
                        className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 border border-walnut/50 bg-white px-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-deep-walnut transition-colors hover:border-deep-walnut hover:bg-beige/40"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-walnut" strokeWidth={1.5} />
                        <span>Take a Final Tour of Your Dream Home</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsReviewOpen(true)}
                      className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 border border-deep-walnut/45 bg-beige/40 px-4 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-deep-walnut transition-colors hover:border-deep-walnut hover:bg-beige/75"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Review Dream Home</span>
                    </button>
                    <button
                      type="button"
                      disabled={isAddingAll}
                      onClick={handleAddAllToCart}
                      className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 bg-charcoal px-4 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut disabled:opacity-55"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>{isAddingAll ? 'Adding to Cart...' : 'Add All to Cart'}</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="group inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 border border-charcoal/22 bg-white px-4 font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal hover:bg-beige/35"
                >
                  <span>Continue Exploring</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={1.5}
                  />
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <DreamHomeReviewModal
        isOpen={isReviewOpen}
        selectedHomeType={selectedHomeType}
        exploredRooms={exploredRooms}
        summary={summary}
        liveProducts={liveProducts}
        isAddingAll={isAddingAll}
        batchResult={batchResult}
        onAddAllToCart={handleAddAllToCart}
        onVisitRoom={(rid) => {
          onNavigateToRoom?.(rid)
          onClose?.()
        }}
        onEditItem={handleEditItem}
        onRemoveItem={removeItem}
        onClose={() => setIsReviewOpen(false)}
      />
    </>
  )
}
