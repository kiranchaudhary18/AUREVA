import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, Plus, X } from 'lucide-react'
import { useLockBodyScroll } from '../../hooks/useScrollState'
import { formatINR } from '../../utils/formatCurrency'

export function ProductDetailModal({
  product,
  isOpen,
  onClose,
  placementAreas = [],
  isVariantSelected,
  onSelectProduct,
}) {
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedMaterial, setSelectedMaterial] = useState('')
  const [selectedVariantId, setSelectedVariantId] = useState(null)
  const [placementAreaId, setPlacementAreaId] = useState('')
  const [activeImage, setActiveImage] = useState('')

  useLockBodyScroll(isOpen)

  useEffect(() => {
    if (!product) return
    setSelectedColor(product.colorOptions?.[0]?.name || '')
    setSelectedMaterial(product.material || '')
    setSelectedVariantId(product.variants?.[0]?._id || null)
    setPlacementAreaId('')
    setActiveImage(product.image || product.images?.[0] || '')
  }, [product])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!product) return null

  const alreadySelected = isVariantSelected({
    product,
    selectedVariantId,
    selectedColor,
    selectedMaterial,
  })
  const isAvailable = product.inStock !== false
  const gallery =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image].filter(Boolean)

  const handleAdd = () => {
    if (!isAvailable || alreadySelected) return
    onSelectProduct({
      product,
      selectedVariantId,
      selectedColor,
      selectedMaterial,
      placementAreaId: placementAreaId || null,
    })
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="visualizer-product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.button
            type="button"
            aria-label="Close product preview"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-charcoal/55"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto border border-charcoal/15 bg-cream shadow-[0_24px_64px_rgba(41,37,31,0.28)] md:grid-cols-12"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/15 bg-cream/95 text-charcoal transition-colors hover:border-charcoal"
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>

            {/* Left Gallery */}
            <div className="bg-white md:col-span-6">
              <div className="aspect-[4/3] w-full overflow-hidden bg-white md:aspect-square">
                <img
                  src={activeImage || product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>
              {gallery.length > 1 && (
                <div className="flex gap-2 overflow-x-auto border-t border-charcoal/10 p-3">
                  {gallery.slice(0, 5).map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      className={`h-14 w-14 shrink-0 cursor-pointer overflow-hidden border transition-colors ${
                        activeImage === imgUrl
                          ? 'border-deep-walnut'
                          : 'border-charcoal/15 hover:border-walnut'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.name} view ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Product Details & Variant Selection */}
            <div className="flex flex-col p-6 sm:p-8 md:col-span-6">
              <div className="flex flex-wrap items-center gap-2 pr-8">
                <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.22em] text-walnut">
                  {product.category || 'Furniture'}
                </p>
                <span aria-hidden="true" className="text-charcoal/30">
                  &bull;
                </span>
                <span
                  className={`font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] ${
                    isAvailable ? 'text-deep-walnut' : 'text-charcoal/55'
                  }`}
                >
                  {isAvailable ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>

              <h3
                id="visualizer-product-modal-title"
                className="mt-2 font-serif text-[2rem] font-normal leading-tight text-charcoal"
              >
                {product.name}
              </h3>

              <div className="mt-3 flex items-baseline gap-3">
                <p className="font-sans text-[1.25rem] font-medium text-charcoal">
                  {formatINR(product.price)}
                </p>
                {product.originalPrice && product.originalPrice > product.price && (
                  <p className="font-sans text-[13px] text-charcoal/50 line-through">
                    {formatINR(product.originalPrice)}
                  </p>
                )}
              </div>

              {(product.shortDescription || product.description) && (
                <p className="mt-4 line-clamp-4 font-sans text-[13.5px] leading-relaxed text-charcoal/76">
                  {product.shortDescription || product.description}
                </p>
              )}

              {/* Material & Dimensions (only shown if present in real product data) */}
              {(product.material || product.dimensions) && (
                <dl className="mt-5 grid grid-cols-1 gap-2.5 border-y border-charcoal/12 py-4 font-sans text-[12.5px] sm:grid-cols-2">
                  {product.material && (
                    <div>
                      <dt className="text-[10px] uppercase tracking-[0.18em] text-walnut">
                        Material
                      </dt>
                      <dd className="mt-0.5 text-charcoal">{product.material}</dd>
                    </div>
                  )}
                  {product.dimensions && (
                    <div>
                      <dt className="text-[10px] uppercase tracking-[0.18em] text-walnut">
                        Dimensions
                      </dt>
                      <dd className="mt-0.5 text-charcoal">{product.dimensions}</dd>
                    </div>
                  )}
                </dl>
              )}

              {/* Color Swatches */}
              {product.colorOptions?.length > 0 && (
                <div className="mt-5">
                  <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal/70">
                    Color: <span className="font-normal text-charcoal">{selectedColor}</span>
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {product.colorOptions.map((color) => {
                      const active = selectedColor === color.name
                      return (
                        <button
                          key={color.name}
                          type="button"
                          onClick={() => {
                            setSelectedColor(color.name)
                            if (color.image) setActiveImage(color.image)
                          }}
                          className={`inline-flex cursor-pointer items-center gap-2 border px-2.5 py-1.5 font-sans text-[11.5px] transition-colors ${
                            active
                              ? 'border-deep-walnut bg-beige/60 text-charcoal'
                              : 'border-charcoal/18 bg-white text-charcoal/80 hover:border-walnut'
                          }`}
                        >
                          <span
                            style={{ backgroundColor: color.hex || '#D6C6B2' }}
                            className="h-3.5 w-3.5 rounded-full border border-charcoal/20"
                          />
                          <span>{color.name}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Placement Area Assignment */}
              {placementAreas.length > 0 && (
                <div className="mt-5">
                  <label
                    htmlFor="modal-placement-area"
                    className="block font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal/70"
                  >
                    Assign Placement Area (Optional)
                  </label>
                  <select
                    id="modal-placement-area"
                    value={placementAreaId}
                    onChange={(event) => setPlacementAreaId(event.target.value)}
                    className="mt-2 h-10 w-full cursor-pointer border border-charcoal/20 bg-white px-3 font-sans text-[12.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
                  >
                    <option value="">General room / Unassigned</option>
                    {placementAreas.map((area, index) => (
                      <option key={area.selectionId} value={area.selectionId}>
                        Area {index + 1} – {area.areaName} ({area.furnitureType})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Actions */}
              <div className="mt-auto space-y-3 pt-7">
                <button
                  type="button"
                  disabled={!isAvailable || alreadySelected}
                  onClick={handleAdd}
                  className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-charcoal px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {alreadySelected ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={2} />
                      <span>Variant Already Selected</span>
                    </>
                  ) : !isAvailable ? (
                    <span>Currently Out of Stock</span>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" strokeWidth={1.8} />
                      <span>Select Furniture</span>
                    </>
                  )}
                </button>

                <Link
                  to={`/product/${product.slug}`}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 border border-charcoal/22 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal"
                >
                  <span>View Full Product Page</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
