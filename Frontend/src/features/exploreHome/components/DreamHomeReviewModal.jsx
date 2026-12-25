import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  AlertCircle,
  ArrowUpRight,
  Box,
  CheckCircle2,
  Home,
  ImageOff,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react'
import { formatINR } from '../../../utils/formatCurrency'
import { EDITORIAL_EASE } from '../constants/animationConfig'
import {
  checkCustomizationPurchasability,
  resolveItemPriceAndStock,
} from '../constants/dreamHomeConfig'
import { ROOM_CAMERA_CONFIG } from '../constants/roomCameraConfig'

const HOME_TYPE_LABELS = {
  '1bhk': '1 BHK Residence',
  '2bhk': '2 BHK Residence',
  '3bhk': '3 BHK Residence',
  '4bhk': '4 BHK Residence',
  villa: 'Luxury Villa',
}

/**
 * Full Final Dream Home Review modal (Step 15).
 * Displays selected house type, explored rooms, room-grouped furniture with
 * real variants/customizations/current prices, estimated total, and Add All to Cart.
 * Never forces completing every room.
 */
export function DreamHomeReviewModal({
  isOpen = false,
  selectedHomeType = null,
  exploredRooms = [],
  summary,
  liveProducts = {},
  isAddingAll = false,
  batchResult = null,
  onAddAllToCart,
  onVisitRoom,
  onEditItem,
  onRemoveItem,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion()
  const homeLabel = HOME_TYPE_LABELS[selectedHomeType] || 'Custom Dream Home'
  const groups = summary?.groups || []
  const exploredLabels = exploredRooms
    .map((id) => ROOM_CAMERA_CONFIG[id]?.label || id)
    .filter(Boolean)

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Final Dream Home Review"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden border border-charcoal/18 bg-cream shadow-[0_28px_72px_rgba(41,37,31,0.28)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-charcoal/12 px-6 py-4">
              <div>
                <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
                  Final Review &bull; {homeLabel}
                </p>
                <h2 className="mt-1 font-serif text-[1.65rem] font-normal text-charcoal sm:text-[1.9rem]">
                  Your Dream Home Summary
                </h2>
                {exploredLabels.length > 0 && (
                  <p className="mt-1 font-sans text-[11.5px] text-charcoal/65">
                    Explored rooms: {exploredLabels.join(' · ')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close review"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/20 bg-white text-charcoal hover:border-charcoal"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              {/* Post-Add Confirmation Banner */}
              {batchResult && (
                <div
                  role="status"
                  className={`border px-5 py-4 font-sans text-[12.5px] ${
                    batchResult.issues?.length > 0
                      ? 'border-deep-walnut/40 bg-beige/55 text-deep-walnut'
                      : 'border-walnut/45 bg-beige/35 text-charcoal'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {batchResult.issues?.length > 0 ? (
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.5} />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-deep-walnut" strokeWidth={1.5} />
                    )}
                    <div className="space-y-2">
                      {batchResult.added?.length > 0 && (
                        <p className="font-medium text-charcoal">
                          Successfully added {batchResult.added.length} item(s) to your AUREVA cart.
                        </p>
                      )}
                      {batchResult.issues?.length > 0 && (
                        <ul className="list-disc space-y-0.5 pl-4 text-[11.5px]">
                          {batchResult.issues.map((issue, idx) => (
                            <li key={`${issue.name || issue.productId}-${idx}`}>
                              {issue.name || 'Item'}: {issue.reason}
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Link
                          to="/cart"
                          className="inline-flex h-9 items-center gap-1.5 bg-charcoal px-4 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-cream hover:bg-deep-walnut"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>View Cart</span>
                        </Link>
                        <button
                          type="button"
                          onClick={onClose}
                          className="inline-flex h-9 cursor-pointer items-center border border-charcoal/22 bg-white px-4 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
                        >
                          Continue Exploring
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Room-Wise Grouped Review */}
              {groups.map((group) => (
                <section key={group.roomId} className="space-y-3 border border-charcoal/12 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal/10 pb-2.5">
                    <div>
                      <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut">
                        {group.label} &bull; {group.itemCount}{' '}
                        {group.itemCount === 1 ? 'piece' : 'pieces'}
                      </p>
                      <p className="mt-0.5 font-sans text-[11px] text-charcoal/60">
                        Estimated room value: {formatINR(group.estimatedSubtotal)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onVisitRoom?.(group.roomId)
                        onClose?.()
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-deep-walnut hover:underline"
                    >
                      <Home className="h-3 w-3" strokeWidth={1.5} />
                      <span>Return to Room</span>
                    </button>
                  </div>

                  <ul className="divide-y divide-charcoal/8">
                    {group.entries.map((item) => {
                      const key = item.productSlug || item.productId
                      const product = liveProducts[key]
                      const { price, inStock, variantMissing } = resolveItemPriceAndStock(
                        product,
                        item,
                      )
                      const purchasability = checkCustomizationPurchasability(item, product)
                      const detailLabel = [item.selectedColor, item.selectedMaterial]
                        .filter(Boolean)
                        .join(' · ')

                      return (
                        <li key={item.entryKey} className="flex flex-wrap items-center gap-3 py-3">
                          <div className="h-14 w-16 shrink-0 overflow-hidden border border-charcoal/10 bg-beige/25">
                            {product?.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-charcoal/35">
                                <ImageOff className="h-4 w-4" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate font-serif text-[1.1rem] text-charcoal">
                              {product?.name || item.productSlug}
                            </p>
                            <p className="font-sans text-[11px] text-charcoal/65">
                              Qty {item.quantity}
                              {detailLabel ? ` · ${detailLabel}` : ''}
                              {!inStock ? ' · Out of Stock' : ''}
                            </p>
                            {(variantMissing || purchasability.notice) && (
                              <p className="mt-0.5 font-sans text-[10.5px] text-deep-walnut">
                                {purchasability.notice || 'Selected variant unavailable.'}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-sans text-[12.5px] font-medium text-charcoal">
                              {price !== null ? formatINR(price * item.quantity) : 'Unavailable'}
                            </span>
                            {onEditItem && (
                              <button
                                type="button"
                                onClick={() => {
                                  onEditItem(item, product)
                                  onClose?.()
                                }}
                                title="Edit in 3D room"
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/18 text-charcoal/70 hover:border-deep-walnut hover:text-deep-walnut"
                              >
                                <Box className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                            )}
                            <Link
                              to={`/product/${item.productSlug}`}
                              title="View product details"
                              className="inline-flex h-8 w-8 items-center justify-center border border-charcoal/18 text-charcoal/70 hover:border-charcoal hover:text-charcoal"
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => onRemoveItem?.(item.entryKey)}
                              aria-label={`Remove ${product?.name || item.productSlug}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-charcoal/18 text-charcoal/55 hover:border-deep-walnut hover:text-deep-walnut"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              ))}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-charcoal/12 bg-cream px-6 py-4">
              <div>
                <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal/65">
                  Estimated Total ({summary?.totalQuantity || 0} qty across {summary?.roomCount || 0}{' '}
                  {summary?.roomCount === 1 ? 'room' : 'rooms'})
                </p>
                <p className="font-serif text-[1.7rem] font-normal text-charcoal">
                  {formatINR(summary?.estimatedTotal || 0)}
                </p>
                <p className="font-sans text-[10.5px] text-charcoal/60">
                  Estimate only. Final prices, offers, taxes &amp; stock are validated by the backend in Cart &amp; Checkout.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-11 cursor-pointer items-center border border-charcoal/22 bg-white px-5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
                >
                  Continue Exploring
                </button>
                <button
                  type="button"
                  disabled={isAddingAll || (summary?.totalProducts || 0) === 0}
                  onClick={onAddAllToCart}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 bg-charcoal px-6 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream hover:bg-deep-walnut disabled:opacity-50"
                >
                  <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>{isAddingAll ? 'Adding to Cart...' : 'Add All to Cart'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
