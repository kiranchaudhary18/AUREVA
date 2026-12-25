import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  AlertCircle,
  ArrowUpRight,
  BookmarkPlus,
  Box,
  ImageOff,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react'
import { InlineLoader } from '../../../../components/common/InlineLoader'
import { useStore } from '../../../../hooks/useStore'
import { formatINR } from '../../../../utils/formatCurrency'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import { useDreamHomeCollection } from '../../context/DreamHomeCollectionContext'
import { useRoomProducts } from '../../hooks/useRoomProducts'

/**
 * On-demand live product discovery panel for the active 3D room (Step 12).
 * Uses ONLY real MongoDB products fetched via existing `productService.js`.
 * Zero invented prices, dimensions, stock counts, or duplicate catalogues.
 */
export function RoomProductDiscoveryPanel({
  isOpen = false,
  roomId = 'living-room',
  preferences = {},
  onVisualizeInRoom,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion()
  const { addItem } = useDreamHomeCollection()
  const { showToast } = useStore()

  const {
    roomMeta,
    items,
    consultantNote,
    usedFallbackAlternatives,
    isLoading,
    error,
    retry,
  } = useRoomProducts({
    roomId: roomId || 'living-room',
    preferences,
    enabled: isOpen,
  })

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          key={`room-catalog-${roomMeta.roomId}`}
          role="dialog"
          aria-modal="false"
          aria-label={`AUREVA products for ${roomMeta.label}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
          transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
          className="pointer-events-auto flex max-h-[80dvh] w-full flex-col overflow-hidden border border-charcoal/16 bg-cream/97 shadow-[0_22px_60px_rgba(41,37,31,0.2)] backdrop-blur-md sm:max-h-[calc(100dvh-195px)] sm:w-[410px] lg:w-[440px]"
        >
          {/* Header */}
          <div className="shrink-0 border-b border-charcoal/12 px-5 pb-3.5 pt-2.5 sm:pt-4">
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-charcoal/18 sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-sans text-[9.5px] font-medium uppercase tracking-[0.24em] text-walnut">
                  Real AUREVA Catalogue
                </p>
                <h2 className="mt-0.5 font-serif text-[1.55rem] font-normal leading-tight text-charcoal">
                  {roomMeta.label} Picks
                </h2>
                <p className="mt-0.5 font-sans text-[12px] text-charcoal/68">
                  {roomMeta.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close room catalog"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal hover:border-charcoal"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Scrollable List */}
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {isLoading ? (
              <div className="py-12">
                <InlineLoader label={`Loading ${roomMeta.label} pieces...`} />
              </div>
            ) : error ? (
              <div className="border border-deep-walnut/35 bg-beige/40 p-5 text-center">
                <AlertCircle className="mx-auto h-5 w-5 text-deep-walnut" strokeWidth={1.5} />
                <p className="mt-2 font-sans text-[13px] text-deep-walnut">{error}</p>
                <button
                  type="button"
                  onClick={retry}
                  className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 border border-charcoal/25 bg-cream px-4 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Retry</span>
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="border border-charcoal/12 bg-beige/30 px-5 py-10 text-center">
                <p className="font-serif text-[1.25rem] text-charcoal">
                  No active products found for this room.
                </p>
                <p className="mt-1.5 font-sans text-[12.5px] text-charcoal/66">
                  Try switching to another room or browse the full Shop collection.
                </p>
                <Link
                  to="/shop"
                  className="mt-4 inline-flex h-9 items-center gap-1.5 border border-charcoal/25 bg-white px-4 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
                >
                  <span>Browse Shop</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Consultant Recommendation Note */}
                <div
                  className={`border px-3.5 py-2.5 font-sans text-[12px] leading-relaxed ${
                    usedFallbackAlternatives
                      ? 'border-deep-walnut/35 bg-beige/50 text-deep-walnut'
                      : 'border-walnut/35 bg-beige/30 text-charcoal/85'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 font-medium text-deep-walnut">
                    <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Consultant Pick:</span>
                  </span>{' '}
                  {consultantNote}
                </div>

                {/* Product Cards */}
                <ul className="space-y-3">
                  {items.map(({ product, isExactMatch, matchReasons, linkedAsset }) => (
                    <li
                      key={product.mongoId || product.slug}
                      className="overflow-hidden border border-charcoal/14 bg-white"
                    >
                      <div className="flex gap-3 p-3">
                        <div className="relative h-22 w-22 shrink-0 overflow-hidden border border-charcoal/10 bg-beige/25">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-charcoal/35">
                              <ImageOff className="h-5 w-5" strokeWidth={1.3} />
                            </div>
                          )}
                          {!product.inStock && (
                            <span className="absolute inset-x-0 bottom-0 bg-charcoal/85 py-0.5 text-center font-sans text-[8px] font-medium uppercase tracking-[0.12em] text-cream">
                              Out of Stock
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate font-serif text-[1.12rem] font-normal text-charcoal">
                              {product.name}
                            </p>
                            {isExactMatch && matchReasons.length > 0 && (
                              <span className="shrink-0 border border-walnut/40 bg-beige/55 px-1.5 py-0.5 font-sans text-[8px] font-medium uppercase tracking-[0.12em] text-deep-walnut">
                                Match
                              </span>
                            )}
                          </div>

                          <p className="mt-0.5 font-sans text-[12.5px] font-medium text-deep-walnut">
                            {formatINR(product.price)}
                          </p>

                          <p className="mt-0.5 truncate font-sans text-[10.5px] text-charcoal/60">
                            {product.material || product.category}
                            {product.dimensions ? ` • ${product.dimensions}` : ''}
                          </p>

                          {product.colorOptions?.length > 0 && (
                            <div className="mt-1.5 flex items-center gap-1">
                              {product.colorOptions.map((c) => (
                                <span
                                  key={c.name}
                                  title={c.name}
                                  className="h-3 w-3 rounded-full border border-charcoal/25"
                                  style={{ backgroundColor: c.hex || '#D6C6B2' }}
                                />
                              ))}
                              <span className="ml-1 truncate font-sans text-[9.5px] text-charcoal/55">
                                {product.inStock
                                  ? product.stockCount <= 3
                                    ? `Only ${product.stockCount} left`
                                    : 'In Stock'
                                  : 'Unavailable'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Card Actions */}
                      <div className="flex items-center gap-1.5 border-t border-charcoal/10 bg-cream/65 px-3 py-2">
                        {linkedAsset && (
                          <button
                            type="button"
                            onClick={() => onVisualizeInRoom?.(linkedAsset)}
                            className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1 bg-charcoal px-2.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-cream transition-colors hover:bg-deep-walnut"
                          >
                            <Box className="h-3 w-3" strokeWidth={1.5} />
                            <span>Visualize</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            const res = addItem({
                              productId: product.mongoId || product.id,
                              productSlug: product.slug,
                              roomId: roomMeta.roomId,
                              selectedColor: product.colorOptions?.[0]?.name || '',
                              selectedMaterial: product.material || '',
                              quantity: 1,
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
                          className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1 border border-deep-walnut/40 bg-beige/45 px-2.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.12em] text-deep-walnut transition-colors hover:border-deep-walnut hover:bg-beige/80"
                        >
                          <BookmarkPlus className="h-3 w-3" strokeWidth={1.5} />
                          <span>Save</span>
                        </button>

                        <Link
                          to={`/product/${product.slug}`}
                          className="inline-flex h-8 items-center justify-center gap-0.5 border border-charcoal/20 bg-white px-2.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.12em] text-charcoal hover:border-charcoal"
                        >
                          <span>Details</span>
                          <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
