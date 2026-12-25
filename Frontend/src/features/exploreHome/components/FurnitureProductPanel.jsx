import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  AlertCircle,
  ArrowUpRight,
  BookmarkPlus,
  Heart,
  ImageOff,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react'
import { InlineLoader } from '../../../components/common/InlineLoader'
import { useStore } from '../../../hooks/useStore'
import { formatINR, getDiscountPercent } from '../../../utils/formatCurrency'
import { ROOM_CAMERA_CONFIG } from '../constants/roomCameraConfig'
import { useDreamHomeCollection } from '../context/DreamHomeCollectionContext'
import { useExploreProduct } from '../hooks/useExploreProduct'
import { FurnitureCustomizationPanel } from './FurnitureCustomizationPanel'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

/**
 * Luxury minimal slide-in product details panel (desktop right drawer / mobile bottom sheet)
 * wired directly to the live AUREVA Product API and existing StoreProvider Cart & Wishlist.
 */
export function FurnitureProductPanel({
  asset,
  activeCustomization = null,
  isComparingOriginal = false,
  onToggleCompareOriginal,
  canUndoCustomization = false,
  onUndoCustomization,
  hasUnappliedChanges = false,
  onApplyCustomization,
  onCancelCustomization,
  onOpenComparison,
  onCustomizeFurniture,
  onResetCustomization,
  onOpenArrange,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion()
  const { addToCart, toggleWishlist, isWishlisted, showToast } = useStore()
  const { addItem: addToDreamHome, items: collectionItems, updateVariant } =
    useDreamHomeCollection()
  const { product, isLoading, error, isDisplayOnly, retry } = useExploreProduct(asset)

  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedMaterial, setSelectedMaterial] = useState('')
  const [selectedVariantId, setSelectedVariantId] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [actionError, setActionError] = useState('')
  const addLockRef = useRef(false)

  const defaultColor = product?.colorOptions?.[0]?.name || ''
  const defaultVariantId = useMemo(() => {
    if (!Array.isArray(product?.variants) || product.variants.length === 0) return null
    return (
      product.variants.find((v) => Number(v.stock ?? 0) > 0)?._id ||
      product.variants[0]?._id ||
      null
    )
  }, [product])

  // Sync gallery, variant & quantity whenever the selected 3D product changes
  // or when Undo / Cancel updates activeCustomization from outside.
  useEffect(() => {
    setActiveImageIndex(0)
    setQuantity(1)
    setActionError('')
    setSelectedColor(activeCustomization?.selectedColor || defaultColor)
    setSelectedMaterial(activeCustomization?.selectedMaterial || product?.material || '')
    setSelectedVariantId(activeCustomization?.selectedVariantId ?? defaultVariantId)
  }, [
    product?.mongoId,
    asset?.furnitureId,
    defaultColor,
    defaultVariantId,
    activeCustomization?.selectedColor,
    activeCustomization?.selectedMaterial,
    activeCustomization?.selectedVariantId,
  ]) // eslint-disable-line react-hooks/exhaustive-deps

  const roomLabel = asset?.roomId
    ? ROOM_CAMERA_CONFIG[asset.roomId]?.label || asset.roomId
    : ''

  const gallery = useMemo(() => {
    if (!product) return []
    const imgs = Array.isArray(product.images) ? product.images.filter(Boolean) : []
    if (imgs.length > 0) return imgs
    return product.image ? [product.image] : []
  }, [product])

  const activeVariant = useMemo(() => {
    if (!product?.variants?.length || !selectedVariantId) return null
    return product.variants.find((v) => String(v._id) === String(selectedVariantId)) || null
  }, [product, selectedVariantId])

  const availableStock = activeVariant
    ? Math.max(0, Number(activeVariant.stock ?? 0))
    : Math.max(0, Number(product?.stockCount ?? 0))

  const isInStock = product
    ? activeVariant
      ? availableStock > 0
      : Boolean(product.inStock && availableStock > 0)
    : false

  const displayPrice = product
    ? Math.max(0, Number(product.price || 0) + Number(activeVariant?.priceDelta || 0))
    : 0
  const compareAtPrice =
    product?.originalPrice && product.originalPrice > displayPrice
      ? Number(product.originalPrice)
      : null
  const discountPct = compareAtPrice
    ? getDiscountPercent(displayPrice, compareAtPrice)
    : 0

  // Clamp quantity safely when switching to a lower-stock variant
  useEffect(() => {
    if (availableStock > 0 && quantity > availableStock) {
      setQuantity(availableStock)
    } else if (availableStock === 0 && quantity !== 1) {
      setQuantity(1)
    }
  }, [availableStock, quantity])

  const handleSelectVariant = (variant) => {
    const nextColor = variant.color || selectedColor
    const nextMat = variant.material || selectedMaterial
    setSelectedVariantId(variant._id)
    if (variant.color) setSelectedColor(variant.color)
    if (variant.material) setSelectedMaterial(variant.material)
    setActionError('')
    setQuantity(1)
    if (asset) {
      onCustomizeFurniture?.(asset.furnitureId || asset.id, {
        productSlug: product?.slug || asset.productSlug,
        selectedColor: nextColor,
        selectedMaterial: nextMat,
        selectedVariantId: variant._id,
        originalColor: defaultColor,
        originalMaterial: product?.material || '',
      })
    }
  }

  const handleSelectColor = (colorOption) => {
    setSelectedColor(colorOption.name)
    if (typeof colorOption.slideIndex === 'number' && gallery[colorOption.slideIndex]) {
      setActiveImageIndex(colorOption.slideIndex)
    }
    setActionError('')
    if (asset) {
      onCustomizeFurniture?.(asset.furnitureId || asset.id, {
        productSlug: product?.slug || asset.productSlug,
        selectedColor: colorOption.name,
        selectedMaterial,
        selectedVariantId,
        originalColor: defaultColor,
        originalMaterial: product?.material || '',
      })
    }
  }

  const handleApplyCurrentCustomization = () => {
    if (!asset || !product) return
    onApplyCustomization?.(asset.furnitureId || asset.id)
    const existingEntry = collectionItems.find(
      (ci) =>
        (ci.productSlug === product.slug || ci.productId === product.mongoId) &&
        ci.roomId === asset?.roomId,
    )
    if (existingEntry) {
      updateVariant(existingEntry.entryKey, {
        selectedColor,
        selectedMaterial,
        selectedVariantId,
      })
    }
    showToast('Customization saved for this piece')
  }

  const handleCancelCurrentCustomization = () => {
    if (!asset) return
    onCancelCustomization?.(asset.furnitureId || asset.id)
    showToast('Reverted unapplied changes')
  }

  const handleResetCustomization = () => {
    setSelectedColor(defaultColor)
    setSelectedMaterial(product?.material || '')
    setSelectedVariantId(defaultVariantId)
    setActiveImageIndex(0)
    setActionError('')
    if (asset) {
      onResetCustomization?.(asset.furnitureId || asset.id)
    }
    // Keep any existing Dream Home Collection entry for this room/product in sync
    if (product) {
      const existingEntry = collectionItems.find(
        (ci) =>
          (ci.productSlug === product.slug || ci.productId === product.mongoId) &&
          ci.roomId === asset?.roomId,
      )
      if (existingEntry) {
        updateVariant(existingEntry.entryKey, {
          selectedColor: defaultColor,
          selectedMaterial: product.material || '',
          selectedVariantId: defaultVariantId,
        })
      }
    }
    showToast('Reset furniture finish to default')
  }

  const handleAddToCart = async () => {
    if (!product || !isInStock || addLockRef.current) return
    addLockRef.current = true
    setIsAdding(true)
    setActionError('')
    try {
      const result = await addToCart(
        {
          ...product,
          selectedColor,
          selectedMaterial,
          stockCount: availableStock,
        },
        quantity,
      )
      if (result?.ok === false && !result.stale && !result.duplicate) {
        setActionError(
          result.error || 'Unable to add this piece to your cart. Please try again.',
        )
      }
    } catch {
      setActionError('Unable to add this piece to your cart. Please try again.')
    } finally {
      addLockRef.current = false
      setIsAdding(false)
    }
  }

  const wishlisted = product ? isWishlisted(product.slug || product.id) : false
  const hasRealRating = Number(product?.reviewCount || 0) > 0 && Number(product?.rating || 0) > 0

  return (
    <AnimatePresence>
      {asset && (
        <motion.aside
          key={asset.furnitureId || asset.id}
          role="dialog"
          aria-modal="false"
          aria-label={`Product details for ${asset.displayName}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20, x: 0 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
          transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
          className="pointer-events-auto flex max-h-[74dvh] w-full flex-col overflow-hidden border border-charcoal/16 bg-cream/97 shadow-[0_20px_56px_rgba(41,37,31,0.18)] backdrop-blur-md sm:max-h-[calc(100dvh-195px)] sm:w-[375px] lg:w-[405px]"
        >
          {/* Mobile Handle + Header */}
          <div className="shrink-0 border-b border-charcoal/10 px-5 pb-3.5 pt-2.5 sm:pt-4">
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-charcoal/18 sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-sans text-[9.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                  {roomLabel} &bull; {asset.category}
                </p>
                <h2 className="mt-0.5 truncate font-serif text-[1.4rem] font-normal leading-tight text-charcoal sm:text-[1.55rem]">
                  {product?.name || asset.displayName}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close product panel"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal transition-colors hover:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-walnut"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Scrollable Content Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {isDisplayOnly ? (
              <div className="border border-charcoal/12 bg-beige/35 px-5 py-8 text-center">
                <p className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-walnut">
                  Architectural Styling Piece
                </p>
                <h3 className="mt-2 font-serif text-[1.4rem] font-normal text-charcoal">
                  {asset.displayName}
                </h3>
                <p className="mt-2 font-sans text-[13px] leading-relaxed text-charcoal/70">
                  This visual styling piece completes the room composition and
                  is not currently linked to an active catalog product.
                </p>
              </div>
            ) : isLoading ? (
              <div className="py-12">
                <InlineLoader label="Loading product details..." />
              </div>
            ) : error ? (
              <div className="border border-deep-walnut/35 bg-beige/40 p-5 text-center">
                <AlertCircle className="mx-auto h-5 w-5 text-deep-walnut" strokeWidth={1.5} />
                <p className="mt-2.5 font-sans text-[13px] text-deep-walnut">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={retry}
                  className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 border border-charcoal/25 bg-cream px-4 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Retry</span>
                </button>
              </div>
            ) : product ? (
              <div className="space-y-5">
                {/* Product Image Gallery */}
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden border border-charcoal/10 bg-white">
                    {gallery[activeImageIndex] ? (
                      <img
                        src={gallery[activeImageIndex]}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-beige/30 text-charcoal/45">
                        <ImageOff className="h-6 w-6" strokeWidth={1.3} />
                        <span className="font-sans text-[10px] uppercase tracking-[0.16em]">
                          Image Unavailable
                        </span>
                      </div>
                    )}

                    {discountPct > 0 && (
                      <span className="absolute left-3 top-3 bg-deep-walnut px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-cream">
                        {discountPct}% Off
                      </span>
                    )}
                  </div>

                  {gallery.length > 1 && (
                    <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
                      {gallery.map((imgUrl, idx) => (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => setActiveImageIndex(idx)}
                          aria-label={`View image ${idx + 1}`}
                          className={`h-14 w-16 shrink-0 cursor-pointer overflow-hidden border bg-white transition-colors ${
                            idx === activeImageIndex
                              ? 'border-deep-walnut'
                              : 'border-charcoal/14 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Price, Rating & Stock */}
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-charcoal/10 pb-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-serif text-[1.7rem] font-normal text-charcoal">
                      {formatINR(displayPrice)}
                    </span>
                    {compareAtPrice && (
                      <span className="font-sans text-[13px] text-charcoal/45 line-through">
                        {formatINR(compareAtPrice)}
                      </span>
                    )}
                  </div>

                  <span
                    className={`border px-2.5 py-0.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] ${
                      !isInStock
                        ? 'border-deep-walnut/40 bg-beige/40 text-deep-walnut'
                        : availableStock <= 3
                          ? 'border-walnut/50 bg-beige/55 text-deep-walnut'
                          : 'border-charcoal/18 bg-white text-charcoal/80'
                    }`}
                  >
                    {!isInStock
                      ? 'Out of Stock'
                      : availableStock <= 3
                        ? `Only ${availableStock} Left`
                        : 'In Stock'}
                  </span>
                </div>

                {hasRealRating && (
                  <div className="flex items-center gap-1.5 font-sans text-[12px] text-charcoal/78">
                    <Star
                      className="h-3.5 w-3.5 text-walnut"
                      fill="currentColor"
                      strokeWidth={1.2}
                    />
                    <span className="font-medium text-charcoal">
                      {Number(product.rating).toFixed(1)}
                    </span>
                    <span className="text-charcoal/55">
                      ({product.reviewCount}{' '}
                      {product.reviewCount === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>
                )}

                {/* Description */}
                {(product.shortDescription || product.description) && (
                  <p className="font-sans text-[13px] leading-relaxed text-charcoal/76">
                    {product.shortDescription || product.description}
                  </p>
                )}

                {/* Live 3D Furniture Customization Controls */}
                <FurnitureCustomizationPanel
                  product={product}
                  selectedColor={selectedColor}
                  selectedVariantId={selectedVariantId}
                  defaultColor={defaultColor}
                  defaultVariantId={defaultVariantId}
                  isComparingOriginal={isComparingOriginal}
                  onToggleCompareOriginal={onToggleCompareOriginal}
                  canUndoCustomization={canUndoCustomization}
                  onUndoCustomization={onUndoCustomization}
                  hasUnappliedChanges={hasUnappliedChanges}
                  onApplyCustomization={handleApplyCurrentCustomization}
                  onCancelCustomization={handleCancelCurrentCustomization}
                  onOpenComparison={
                    onOpenComparison
                      ? () =>
                          onOpenComparison({
                            roomId: asset.roomId || 'living-room',
                            baseProductSlug: product.slug || asset.productSlug,
                          })
                      : undefined
                  }
                  onSelectColor={handleSelectColor}
                  onSelectVariant={handleSelectVariant}
                  onReset={handleResetCustomization}
                />

                {/* Material & Dimensions (only shown when real data exists) */}
                {(product.material || product.dimensions) && (
                  <dl className="space-y-1.5 border-t border-charcoal/10 pt-3.5 font-sans text-[12px]">
                    {product.material && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-charcoal/56">Material</dt>
                        <dd className="text-right text-charcoal">{product.material}</dd>
                      </div>
                    )}
                    {product.dimensions && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-charcoal/56">Dimensions</dt>
                        <dd className="text-right text-charcoal">{product.dimensions}</dd>
                      </div>
                    )}
                  </dl>
                )}

                {/* Highlights (when real data exists) */}
                {product.highlights?.length > 0 && (
                  <ul className="space-y-1 border-t border-charcoal/10 pt-3.5 font-sans text-[12px] text-charcoal/74">
                    {product.highlights.slice(0, 4).map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-walnut" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {actionError && (
                  <p role="alert" className="font-sans text-[12px] text-deep-walnut">
                    {actionError}
                  </p>
                )}
              </div>
            ) : null}
          </div>

          {/* Sticky Footer Actions (only for loaded catalog products) */}
          {!isDisplayOnly && product && !isLoading && !error && (
            <div className="shrink-0 space-y-2.5 border-t border-charcoal/12 bg-cream px-5 py-4">
              <div className="flex items-center gap-2.5">
                {/* Quantity Selector */}
                <div className="inline-flex h-11 items-center border border-charcoal/20 bg-white">
                  <button
                    type="button"
                    disabled={quantity <= 1 || !isInStock}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="inline-flex h-full w-9 cursor-pointer items-center justify-center text-charcoal disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </button>
                  <span className="w-8 text-center font-sans text-[12.5px] font-medium text-charcoal">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={!isInStock || quantity >= availableStock}
                    onClick={() =>
                      setQuantity((q) => Math.min(availableStock, q + 1))
                    }
                    aria-label="Increase quantity"
                    className="inline-flex h-full w-9 cursor-pointer items-center justify-center text-charcoal disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  type="button"
                  disabled={!isInStock || isAdding}
                  onClick={handleAddToCart}
                  className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 bg-charcoal px-4 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-cream transition-colors hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>
                    {!isInStock
                      ? 'Out of Stock'
                      : isAdding
                        ? 'Adding...'
                        : 'Add to Cart'}
                  </span>
                </button>

                {/* Wishlist */}
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label={
                    wishlisted ? 'Remove from wishlist' : 'Save to wishlist'
                  }
                  className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border transition-colors ${
                    wishlisted
                      ? 'border-deep-walnut bg-beige/60 text-deep-walnut'
                      : 'border-charcoal/20 bg-white text-charcoal hover:border-walnut'
                  }`}
                >
                  <Heart
                    className="h-4 w-4"
                    strokeWidth={1.5}
                    fill={wishlisted ? 'currentColor' : 'none'}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const res = addToDreamHome({
                    productId: product.mongoId || product.id,
                    productSlug: product.slug || asset.productSlug,
                    roomId: asset.roomId,
                    selectedVariantId,
                    selectedColor,
                    selectedMaterial,
                    quantity,
                    liveProduct: product,
                  })
                  if (res.ok) {
                    showToast(
                      res.updatedExisting
                        ? `Updated ${product.name} in My Dream Home`
                        : `Added ${product.name} to My Dream Home`,
                    )
                  }
                }}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 border border-deep-walnut/45 bg-beige/40 px-4 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-deep-walnut transition-colors hover:border-deep-walnut hover:bg-beige/75"
              >
                <BookmarkPlus className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Add to My Dream Home</span>
              </button>

              {onOpenArrange && (
                <button
                  type="button"
                  onClick={onOpenArrange}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 border border-walnut/50 bg-white px-4 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-deep-walnut hover:bg-beige/45"
                >
                  <span>Move / Rotate in 3D Room</span>
                </button>
              )}

              <Link
                to={`/product/${product.slug}`}
                className="group inline-flex h-10 w-full items-center justify-center gap-1.5 border border-charcoal/22 bg-white px-4 font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal hover:bg-beige/35"
              >
                <span>View Full Details</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
