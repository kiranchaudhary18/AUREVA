import { Link } from 'react-router-dom'
import { ArrowUpRight, BookmarkPlus, ImageOff } from 'lucide-react'
import { useStore } from '../../../../hooks/useStore'
import { formatINR } from '../../../../utils/formatCurrency'
import { useDreamHomeCollection } from '../../context/DreamHomeCollectionContext'

/**
 * Compact verified product recommendation cards displayed inside the consultation
 * panel (Step 10). Always uses authoritative MongoDB product records and prices.
 */
export function AIRecommendationStrip({
  recommendations = [],
  currentRoomId = 'living-room',
}) {
  const { addItem } = useDreamHomeCollection()
  const { showToast } = useStore()

  if (!Array.isArray(recommendations) || recommendations.length === 0) {
    return null
  }

  return (
    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
      {recommendations.map((product) => {
        const roomTarget =
          currentRoomId &&
          ['living-room', 'bedroom', 'dining-room', 'workspace'].includes(currentRoomId)
            ? currentRoomId
            : 'living-room'

        return (
          <article
            key={product.slug || product.mongoId}
            className="flex flex-col overflow-hidden border border-charcoal/14 bg-white/95"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-beige/30">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-charcoal/35">
                  <ImageOff className="h-5 w-5" strokeWidth={1.3} />
                </div>
              )}
              {!product.inStock && (
                <span className="absolute left-2 top-2 bg-charcoal/85 px-2 py-0.5 font-sans text-[8.5px] font-medium uppercase tracking-[0.14em] text-cream">
                  Out of Stock
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between p-2.5">
              <div>
                <p className="truncate font-serif text-[0.98rem] font-normal leading-tight text-charcoal">
                  {product.name}
                </p>
                <p className="mt-0.5 font-sans text-[11.5px] font-medium text-deep-walnut">
                  {formatINR(product.price)}
                </p>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const res = addItem({
                      productId: product.mongoId || product.id,
                      productSlug: product.slug,
                      roomId: roomTarget,
                      selectedColor: product.colorOptions?.[0]?.name || '',
                      selectedMaterial: product.material || '',
                      quantity: 1,
                      liveProduct: product,
                    })
                    if (res.ok) {
                      showToast(`Added ${product.name} to My Dream Home`)
                    }
                  }}
                  className="inline-flex h-7 flex-1 cursor-pointer items-center justify-center gap-1 border border-deep-walnut/40 bg-beige/40 px-2 font-sans text-[9px] font-medium uppercase tracking-[0.12em] text-deep-walnut transition-colors hover:border-deep-walnut hover:bg-beige/75"
                >
                  <BookmarkPlus className="h-3 w-3" strokeWidth={1.5} />
                  <span>Save</span>
                </button>

                <Link
                  to={`/product/${product.slug}`}
                  className="inline-flex h-7 items-center justify-center gap-0.5 border border-charcoal/20 bg-white px-2 font-sans text-[9px] font-medium uppercase tracking-[0.12em] text-charcoal transition-colors hover:border-charcoal"
                  aria-label={`View ${product.name}`}
                >
                  <span>View</span>
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
