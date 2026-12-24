import { Minus, Plus } from 'lucide-react'

export function QuantitySelector({ quantity, maxStock, onChange, disabled }) {
  const canDecrease = !disabled && quantity > 1
  const canIncrease = !disabled && quantity < maxStock

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-charcoal/60">
          Quantity
        </p>
        {!disabled && maxStock > 0 && maxStock <= 5 && (
          <p className="font-sans text-[11px] text-deep-walnut">
            Only {maxStock} remaining
          </p>
        )}
      </div>

      <div className="mt-3 inline-flex h-12 items-center border border-charcoal/22 bg-white">
        <button
          type="button"
          onClick={() => canDecrease && onChange(quantity - 1)}
          disabled={!canDecrease}
          aria-label="Decrease quantity"
          className="inline-flex h-full w-12 cursor-pointer items-center justify-center text-charcoal transition-colors hover:bg-beige/50 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
        >
          <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>

        <span
          aria-live="polite"
          className="min-w-12 text-center font-sans text-[14px] font-medium text-charcoal"
        >
          {disabled ? 0 : quantity}
        </span>

        <button
          type="button"
          onClick={() => canIncrease && onChange(quantity + 1)}
          disabled={!canIncrease}
          aria-label="Increase quantity"
          className="inline-flex h-full w-12 cursor-pointer items-center justify-center text-charcoal transition-colors hover:bg-beige/50 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  )
}
