import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Armchair,
  ArrowUpRight,
  BedDouble,
  Check,
  DoorClosed,
  DoorOpen,
  Footprints,
  Move,
  RefreshCw,
  RotateCcw,
  RotateCw,
  ShoppingBag,
  X,
} from 'lucide-react'
import { ALL_PRODUCTS } from '../../../../data/products'
import { useStore } from '../../../../hooks/useStore'
import { formatINR } from '../../../../utils/formatCurrency'
import {
  getAvatarInteractionMeta,
  getOpenableMeta,
  resolveColorHex,
  SLOT_SWAP_OPTIONS,
} from '../../constants/roomStarterFurniture'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

/**
 * Contextual Swap & Color Customization Drawer for Step 4 Furnished 3D Home Preview.
 * Lets the customer click any store furniture piece in the room to:
 *  - Swap it with another real AUREVA store product in the same slot category
 *  - Change its colour live using the product's real color options
 *  - Add directly to Cart or View Full Product Details
 */
export function EnvironmentFurniturePanel({
  selection = null,
  isOpen = false,
  isMoving = false,
  hasCustomTransform = false,
  avatarPose = 'stand',
  activeAvatarSlotKey = null,
  onToggleOpen,
  onToggleMove,
  onRotateSlot,
  onAvatarAction,
  onSwapProduct,
  onChangeColor,
  onResetSlot,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion()
  const { addToCart } = useStore()

  const activeProduct = selection
    ? ALL_PRODUCTS.find((p) => p.id === selection.activeSlug) || null
    : null
  const openableMeta = activeProduct ? getOpenableMeta(activeProduct.id) : null
  const avatarMeta = activeProduct ? getAvatarInteractionMeta(activeProduct.id) : null
  const isAvatarUsingThis = Boolean(
    selection &&
      activeAvatarSlotKey === selection.slotKey &&
      avatarMeta &&
      avatarPose === avatarMeta.pose,
  )

  const swapSlugs = selection
    ? SLOT_SWAP_OPTIONS[selection.slotRole] || [selection.activeSlug]
    : []
  const swapProducts = swapSlugs
    .map((slug) => ALL_PRODUCTS.find((p) => p.id === slug))
    .filter(Boolean)

  const handleAdd = async () => {
    if (!activeProduct) return
    await addToCart(
      {
        ...activeProduct,
        selectedColor: selection.activeColor || activeProduct.colors?.[0] || '',
        selectedMaterial: activeProduct.material || '',
      },
      1,
    )
  }

  return (
    <AnimatePresence>
      {selection && activeProduct && (
        <motion.aside
          key={selection.slotKey}
          role="dialog"
          aria-modal="false"
          aria-label={`Customize ${selection.label}`}
          initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, x: 20 }}
          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
          className="pointer-events-auto flex max-h-[78dvh] w-full flex-col overflow-hidden border border-charcoal/16 bg-cream/97 shadow-[0_22px_58px_rgba(41,37,31,0.22)] backdrop-blur-md sm:w-[365px]"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-charcoal/12 px-5 py-4">
            <div className="min-w-0">
              <p className="font-sans text-[9.5px] font-semibold uppercase tracking-[0.22em] text-walnut">
                {selection.roomName} &bull; {selection.label}
              </p>
              <h2 className="mt-0.5 truncate font-serif text-[1.4rem] font-normal text-charcoal">
                {activeProduct.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close furniture panel"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-charcoal/18 bg-white text-charcoal hover:border-charcoal"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
            {/* Active Product Preview */}
            <div className="flex gap-3.5 border border-charcoal/10 bg-white p-3">
              <div className="h-20 w-24 shrink-0 overflow-hidden bg-beige/30">
                <img
                  src={activeProduct.image}
                  alt={activeProduct.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-serif text-[1.25rem] text-charcoal">
                  {formatINR(activeProduct.price)}
                </p>
                <p className="mt-0.5 line-clamp-2 font-sans text-[11px] text-charcoal/65">
                  {activeProduct.material}
                </p>
                <p className="mt-1 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-walnut">
                  {activeProduct.inStock ? 'In Stock' : 'Out of Stock'}
                </p>
              </div>
            </div>

            {/* 3D Human Interaction Controls: Sit / Lie Down / Walk Here */}
            {avatarMeta && onAvatarAction && (
              <button
                type="button"
                aria-pressed={isAvatarUsingThis}
                onClick={() =>
                  onAvatarAction(selection, isAvatarUsingThis ? 'stand' : avatarMeta.pose)
                }
                className={`flex h-11 w-full cursor-pointer items-center justify-center gap-2 border font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                  isAvatarUsingThis
                    ? 'border-charcoal bg-charcoal text-cream'
                    : 'border-deep-walnut bg-deep-walnut text-cream hover:bg-charcoal'
                }`}
              >
                {avatarMeta.pose === 'lie' ? (
                  <BedDouble className="h-4 w-4" strokeWidth={1.6} />
                ) : (
                  <Armchair className="h-4 w-4" strokeWidth={1.6} />
                )}
                <span>
                  {isAvatarUsingThis ? avatarMeta.stopLabel : avatarMeta.actionLabel}
                </span>
              </button>
            )}

            {!avatarMeta && !openableMeta && onAvatarAction && (
              <button
                type="button"
                onClick={() => onAvatarAction(selection, 'walk-near')}
                className="flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 border border-charcoal/20 bg-white font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal hover:border-deep-walnut"
              >
                <Footprints className="h-3.5 w-3.5 text-walnut" strokeWidth={1.6} />
                <span>Walk Here</span>
              </button>
            )}

            {/* Open / Close Inside View Control (Almari, Sideboard, Drawers) */}
            {openableMeta && onToggleOpen && (
              <button
                type="button"
                aria-pressed={isOpen}
                onClick={() => onToggleOpen(selection.slotKey)}
                className={`flex h-11 w-full cursor-pointer items-center justify-center gap-2 border font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                  isOpen
                    ? 'border-deep-walnut bg-deep-walnut text-cream'
                    : 'border-deep-walnut/55 bg-beige/55 text-deep-walnut hover:bg-deep-walnut hover:text-cream'
                }`}
              >
                {isOpen ? (
                  <>
                    <DoorClosed className="h-4 w-4" strokeWidth={1.6} />
                    <span>{openableMeta.closeLabel}</span>
                  </>
                ) : (
                  <>
                    <DoorOpen className="h-4 w-4" strokeWidth={1.6} />
                    <span>{openableMeta.actionLabel}</span>
                  </>
                )}
              </button>
            )}

            {/* Move & Rotate Location Controls */}
            {(onToggleMove || onRotateSlot) && (
              <div className="border border-charcoal/12 bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut">
                    <Move className="h-3 w-3" strokeWidth={1.6} />
                    <span>Location &amp; Rotation</span>
                  </p>
                  <span className="font-sans text-[10px] font-medium text-charcoal/60">
                    {Math.round((((selection.rotationY || 0) * 180) / Math.PI + 360) % 360)}°
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  {onToggleMove && (
                    <button
                      type="button"
                      aria-pressed={isMoving}
                      onClick={() => onToggleMove(selection.slotKey)}
                      className={`inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 border px-2.5 font-sans text-[9.5px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                        isMoving
                          ? 'border-deep-walnut bg-deep-walnut text-cream'
                          : 'border-charcoal/20 bg-cream text-charcoal hover:border-deep-walnut'
                      }`}
                    >
                      <Move className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>{isMoving ? 'Click Floor to Place' : 'Move Piece'}</span>
                    </button>
                  )}
                  {onRotateSlot && (
                    <>
                      <button
                        type="button"
                        aria-label="Rotate Left 45 degrees"
                        title="Rotate -45° (Q)"
                        onClick={() => onRotateSlot(selection.slotKey, -Math.PI / 4)}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/20 bg-cream text-charcoal hover:border-deep-walnut"
                      >
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                      <button
                        type="button"
                        aria-label="Rotate Right 45 degrees"
                        title="Rotate +45° (R)"
                        onClick={() => onRotateSlot(selection.slotKey, Math.PI / 4)}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/20 bg-cream text-charcoal hover:border-deep-walnut"
                      >
                        <RotateCw className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                    </>
                  )}
                </div>
                {isMoving && (
                  <p className="mt-2 font-sans text-[10.5px] text-deep-walnut">
                    Move cursor on the floor &amp; click where you want it. Press <strong>Q/R</strong> to rotate or <strong>Esc</strong> to cancel.
                  </p>
                )}
              </div>
            )}

            {/* Live Colour Picker */}
            {Array.isArray(activeProduct.colors) && activeProduct.colors.length > 0 && (
              <div>
                <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut">
                  Change Colour Live
                </p>
                <p className="mt-0.5 font-sans text-[11.5px] text-charcoal/70">
                  Selected:{' '}
                  <strong className="font-medium text-charcoal">
                    {selection.activeColor || activeProduct.colors[0]}
                  </strong>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {activeProduct.colors.map((colorName) => {
                    const currentColor = selection.activeColor || activeProduct.colors[0]
                    const active = currentColor === colorName
                    const hex = resolveColorHex(colorName) || '#D6C6B2'
                    return (
                      <button
                        key={colorName}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChangeColor?.(selection.slotKey, colorName)}
                        className={`inline-flex cursor-pointer items-center gap-2 border px-2.5 py-1.5 font-sans text-[11px] transition-colors ${
                          active
                            ? 'border-deep-walnut bg-beige/65 text-charcoal'
                            : 'border-charcoal/16 bg-white text-charcoal/78 hover:border-walnut'
                        }`}
                      >
                        <span
                          className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-charcoal/25"
                          style={{ backgroundColor: hex }}
                        >
                          {active && (
                            <Check
                              className="h-2 w-2"
                              strokeWidth={3}
                              style={{
                                color:
                                  colorName === 'Black' || colorName === 'Brown'
                                    ? '#F4EFE6'
                                    : '#29251F',
                              }}
                            />
                          )}
                        </span>
                        <span>{colorName}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Swap / Change Furniture */}
            {swapProducts.length > 1 && (
              <div className="border-t border-charcoal/10 pt-4">
                <p className="inline-flex items-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-walnut">
                  <RefreshCw className="h-3 w-3" strokeWidth={1.6} />
                  <span>Replace With Another Piece</span>
                </p>
                <div className="mt-2.5 space-y-2">
                  {swapProducts.map((prod) => {
                    const isCurrent = prod.id === activeProduct.id
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        aria-pressed={isCurrent}
                        onClick={() =>
                          onSwapProduct?.(
                            selection.slotKey,
                            prod.id,
                            prod.colors?.[0] || '',
                          )
                        }
                        className={`flex w-full cursor-pointer items-center gap-3 border p-2 text-left transition-colors ${
                          isCurrent
                            ? 'border-deep-walnut bg-beige/55'
                            : 'border-charcoal/14 bg-white hover:border-walnut'
                        }`}
                      >
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="h-12 w-14 shrink-0 object-cover bg-beige/25"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-serif text-[1.05rem] text-charcoal">
                            {prod.name}
                          </p>
                          <p className="font-sans text-[11px] text-deep-walnut">
                            {formatINR(prod.price)}
                          </p>
                        </div>
                        {isCurrent && (
                          <span className="shrink-0 bg-deep-walnut px-2 py-0.5 font-sans text-[8.5px] font-medium uppercase tracking-[0.14em] text-cream">
                            Placed
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Reset button if customized (piece, colour, position, or rotation) */}
            {(selection.activeSlug !== selection.defaultSlug ||
              selection.activeColor !== '' ||
              hasCustomTransform) && (
              <button
                type="button"
                onClick={() => onResetSlot?.(selection.slotKey)}
                className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 border border-charcoal/18 bg-white font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-charcoal/80 hover:border-deep-walnut"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.6} />
                <span>Reset Position &amp; Piece</span>
              </button>
            )}
          </div>

          {/* Footer Actions */}
          <div className="shrink-0 space-y-2 border-t border-charcoal/12 bg-cream px-5 py-3.5">
            <button
              type="button"
              disabled={!activeProduct.inStock}
              onClick={handleAdd}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 bg-charcoal px-4 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-cream hover:bg-deep-walnut disabled:opacity-50"
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{activeProduct.inStock ? 'Add to Cart' : 'Out of Stock'}</span>
            </button>
            <Link
              to={`/product/${activeProduct.id}`}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 border border-charcoal/20 bg-white font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-charcoal"
            >
              <span>View Product Details</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
