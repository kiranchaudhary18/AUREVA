import { Link } from 'react-router-dom'
import { ArrowRight, X } from 'lucide-react'
import { formatINR } from '../../utils/formatCurrency'

export function FurnitureDiscoveryCard({ hotspot, product, onClose }) {
  const destination = hotspot.destination || hotspot.to || '/shop'

  return (
    <div className="relative flex items-start gap-3.5">
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          onClose()
        }}
        aria-label={`Close ${hotspot.name} card`}
        className="absolute right-0 top-0 inline-flex h-6 w-6 cursor-pointer items-center justify-center text-charcoal/55 transition-colors hover:text-charcoal"
      >
        <X className="h-3.5 w-3.5" strokeWidth={1.6} />
      </button>

      {product?.image && (
        <div className="h-[76px] w-[76px] shrink-0 overflow-hidden bg-white">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col pr-5">
        <p className="font-sans text-[9.5px] font-medium uppercase tracking-[0.2em] text-walnut">
          Featured Piece
        </p>
        <h3 className="mt-0.5 truncate font-serif text-[1.18rem] font-normal leading-snug text-charcoal">
          {hotspot.name}
        </h3>
        <p className="mt-1 line-clamp-2 font-sans text-[12px] leading-snug text-charcoal/72">
          {hotspot.tagline}
        </p>
        {product?.price && (
          <p className="mt-1.5 font-sans text-[11.5px] font-medium text-charcoal/85">
            From {formatINR(product.price)}
          </p>
        )}

        <Link
          to={destination}
          onClick={(event) => {
            event.stopPropagation()
            onClose()
          }}
          className="group mt-2.5 inline-flex items-center gap-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-deep-walnut transition-colors hover:text-charcoal"
        >
          <span>{hotspot.ctaLabel || 'Explore Collection'}</span>
          <ArrowRight
            className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.6}
          />
        </Link>
      </div>
    </div>
  )
}
