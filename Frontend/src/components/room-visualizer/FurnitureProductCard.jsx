import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Plus } from 'lucide-react'
import { formatINR } from '../../utils/formatCurrency'

export function FurnitureProductCard({
  product,
  isSelected,
  onSelect,
  onPreview,
}) {
  const isAvailable = product.inStock !== false
  const materialLabel = product.material || ''
  const colors = Array.isArray(product.colorOptions) ? product.colorOptions : []

  return (
    <article
      className={`group flex h-full flex-col border bg-cream transition-all duration-300 ${
        isSelected
          ? 'border-deep-walnut shadow-[0_10px_28px_rgba(104,75,56,0.14)]'
          : 'border-charcoal/12 hover:border-walnut/65'
      } ${!isAvailable ? 'opacity-85' : ''}`}
    >
      {/* Clickable image opens quick product detail modal */}
      <button
        type="button"
        onClick={() => onPreview?.(product)}
        aria-label={`Preview ${product.name}`}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-white text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-walnut"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        {isSelected && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 bg-deep-walnut px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.18em] text-cream">
            <Check className="h-3 w-3" strokeWidth={2.2} />
            Selected
          </span>
        )}
        {!isAvailable && (
          <span className="absolute left-3 top-3 bg-charcoal/85 px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-cream">
            Out of Stock
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-walnut">
            {product.category || 'Furniture'}
          </p>
          <span
            className={`shrink-0 font-sans text-[10px] ${
              isAvailable ? 'text-deep-walnut' : 'text-charcoal/55'
            }`}
          >
            {isAvailable ? 'In Stock' : 'Unavailable'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onPreview?.(product)}
          className="mt-1 cursor-pointer text-left"
        >
          <h4 className="line-clamp-1 font-serif text-[1.25rem] font-normal text-charcoal transition-colors hover:text-deep-walnut">
            {product.name}
          </h4>
        </button>

        {materialLabel && (
          <p className="mt-1 line-clamp-1 font-sans text-[11.5px] text-charcoal/62">
            {materialLabel}
          </p>
        )}

        {colors.length > 0 && (
          <div className="mt-2 flex items-center gap-1.5">
            {colors.slice(0, 4).map((color) => (
              <span
                key={color.name}
                title={color.name}
                style={{ backgroundColor: color.hex || '#D6C6B2' }}
                className="h-3 w-3 rounded-full border border-charcoal/20"
              />
            ))}
            {colors.length > 4 && (
              <span className="font-sans text-[10px] text-charcoal/55">
                +{colors.length - 4}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto space-y-2.5 pt-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-sans text-[14px] font-medium text-charcoal">
              {formatINR(product.price)}
            </p>
            <Link
              to={`/product/${product.slug}`}
              className="inline-flex items-center gap-1 font-sans text-[10.5px] text-charcoal/68 underline-offset-4 transition-colors hover:text-deep-walnut hover:underline"
            >
              <span>Details</span>
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
            </Link>
          </div>

          <button
            type="button"
            disabled={!isAvailable}
            aria-pressed={isSelected}
            onClick={() => onSelect?.(product)}
            className={`inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 border px-3 font-sans text-[10px] font-medium uppercase tracking-[0.18em] transition-colors duration-250 disabled:cursor-not-allowed disabled:opacity-50 ${
              isSelected
                ? 'border-deep-walnut bg-deep-walnut text-cream hover:bg-charcoal'
                : 'border-charcoal/25 bg-white text-charcoal hover:border-charcoal hover:bg-charcoal hover:text-cream'
            }`}
          >
            {!isAvailable ? (
              <span>Unavailable</span>
            ) : isSelected ? (
              <>
                <Check className="h-3 w-3" strokeWidth={2.2} />
                <span>Selected</span>
              </>
            ) : (
              <>
                <Plus className="h-3 w-3" strokeWidth={2} />
                <span>Select</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}
