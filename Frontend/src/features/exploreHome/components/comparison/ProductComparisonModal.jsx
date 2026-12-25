import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Box, ImageOff, Scale, X } from 'lucide-react'
import { InlineLoader } from '../../../../components/common/InlineLoader'
import { formatINR } from '../../../../utils/formatCurrency'
import { EDITORIAL_EASE } from '../../constants/animationConfig'
import { buildProductComparisonRows } from '../../constants/customizationConfig'
import { findAssetForProductSlug } from '../../constants/roomProductMapping'
import { useRoomProducts } from '../../hooks/useRoomProducts'

/**
 * Side-by-side live comparison modal for 2–3 real AUREVA products in the same
 * room category (Step 14). Strictly displays verified MongoDB attributes and
 * never fabricates prices, materials, dimensions, or availability.
 */
export function ProductComparisonModal({
  isOpen = false,
  roomId = 'living-room',
  baseProductSlug = null,
  onPreviewInRoom,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion()
  const { items, isLoading, error, roomMeta } = useRoomProducts({
    roomId: roomId || 'living-room',
    preferences: {},
    enabled: isOpen,
  })

  const [selectedSlugs, setSelectedSlugs] = useState(() =>
    baseProductSlug ? [baseProductSlug] : [],
  )

  // Always include baseProductSlug when available, plus up to 2 user-picked peers
  const activeSlugs = useMemo(() => {
    const all = items.map((i) => i.product.slug)
    const seeded = []
    if (baseProductSlug && all.includes(baseProductSlug)) seeded.push(baseProductSlug)
    for (const s of selectedSlugs) {
      if (all.includes(s) && !seeded.includes(s)) seeded.push(s)
    }
    if (seeded.length < 2) {
      for (const s of all) {
        if (!seeded.includes(s)) seeded.push(s)
        if (seeded.length >= 2) break
      }
    }
    return seeded.slice(0, 3)
  }, [baseProductSlug, items, selectedSlugs])

  const comparedProducts = useMemo(
    () =>
      activeSlugs
        .map((slug) => items.find((i) => i.product.slug === slug)?.product)
        .filter(Boolean),
    [activeSlugs, items],
  )

  const rows = useMemo(
    () => buildProductComparisonRows(comparedProducts),
    [comparedProducts],
  )

  const toggleSlug = (slug) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((s) => s !== slug)
      }
      if (prev.length >= 3) return prev
      return [...prev, slug]
    })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Compare ${roomMeta.label} furniture`}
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
                <p className="inline-flex items-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-walnut">
                  <Scale className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>{roomMeta.label} &bull; Side-by-Side Comparison</span>
                </p>
                <h2 className="mt-1 font-serif text-[1.6rem] font-normal text-charcoal sm:text-[1.85rem]">
                  Compare Real AUREVA Pieces
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close comparison"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-charcoal/20 bg-white text-charcoal hover:border-charcoal"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {isLoading ? (
                <div className="py-12">
                  <InlineLoader label="Loading real products to compare..." />
                </div>
              ) : error ? (
                <p className="py-8 text-center font-sans text-[13px] text-deep-walnut">
                  {error}
                </p>
              ) : (
                <>
                  {/* Selector chips (pick up to 3 products) */}
                  <div className="mb-5">
                    <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal/65">
                      Select up to 3 products ({activeSlugs.length}/3 selected)
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {items.map(({ product }) => {
                        const checked = activeSlugs.includes(product.slug)
                        return (
                          <button
                            key={product.slug}
                            type="button"
                            onClick={() => toggleSlug(product.slug)}
                            aria-pressed={checked}
                            className={`cursor-pointer border px-3 py-1 font-sans text-[11px] transition-colors ${
                              checked
                                ? 'border-deep-walnut bg-deep-walnut text-cream'
                                : 'border-charcoal/18 bg-white text-charcoal hover:border-walnut'
                            }`}
                          >
                            {product.name}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Side-by-Side Table */}
                  <div className="overflow-x-auto border border-charcoal/14 bg-white">
                    <table className="w-full min-w-[540px] border-collapse text-left font-sans text-[12px]">
                      <thead>
                        <tr className="border-b border-charcoal/12 bg-cream/60">
                          <th className="w-32 px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-charcoal/60">
                            Attribute
                          </th>
                          {rows.map((r) => (
                            <th key={r.id} className="px-4 py-3 align-top">
                              <div className="aspect-[16/10] w-full max-w-[190px] overflow-hidden border border-charcoal/10 bg-beige/30">
                                {r.image ? (
                                  <img
                                    src={r.image}
                                    alt={r.name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-charcoal/35">
                                    <ImageOff className="h-4 w-4" />
                                  </div>
                                )}
                              </div>
                              <p className="mt-2 font-serif text-[1.12rem] font-normal text-charcoal">
                                {r.name}
                              </p>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-charcoal/10">
                        <tr>
                          <td className="px-4 py-2.5 font-medium text-charcoal/65">Verified Price</td>
                          {rows.map((r) => (
                            <td key={r.id} className="px-4 py-2.5 font-medium text-deep-walnut">
                              {formatINR(r.price)}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="px-4 py-2.5 font-medium text-charcoal/65">Material</td>
                          {rows.map((r) => (
                            <td key={r.id} className="px-4 py-2.5 text-charcoal">{r.material}</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="px-4 py-2.5 font-medium text-charcoal/65">Dimensions</td>
                          {rows.map((r) => (
                            <td key={r.id} className="px-4 py-2.5 text-charcoal">{r.dimensions}</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="px-4 py-2.5 font-medium text-charcoal/65">Colours</td>
                          {rows.map((r) => (
                            <td key={r.id} className="px-4 py-2.5 text-charcoal">{r.colors}</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="px-4 py-2.5 font-medium text-charcoal/65">Availability</td>
                          {rows.map((r) => (
                            <td key={r.id} className="px-4 py-2.5 text-charcoal">{r.availability}</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-medium text-charcoal/65">Actions</td>
                          {rows.map((r) => {
                            const asset = findAssetForProductSlug(r.slug)
                            return (
                              <td key={r.id} className="px-4 py-3">
                                <div className="flex flex-wrap gap-1.5">
                                  {asset && onPreviewInRoom && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onPreviewInRoom(asset)
                                        onClose?.()
                                      }}
                                      className="inline-flex h-8 cursor-pointer items-center gap-1 bg-charcoal px-2.5 text-[9.5px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-deep-walnut"
                                    >
                                      <Box className="h-3 w-3" />
                                      <span>Preview</span>
                                    </button>
                                  )}
                                  <Link
                                    to={`/product/${r.slug}`}
                                    className="inline-flex h-8 items-center gap-1 border border-charcoal/20 bg-cream px-2.5 text-[9.5px] font-medium uppercase tracking-[0.14em] text-charcoal hover:border-charcoal"
                                  >
                                    <span>Details</span>
                                    <ArrowUpRight className="h-3 w-3" />
                                  </Link>
                                </div>
                              </td>
                            )
                          })}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
