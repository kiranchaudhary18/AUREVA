import { Truck, Zap } from 'lucide-react'
import {
  calculateDeliveryCharge,
  DELIVERY_OPTIONS,
} from '../../data/deliveryOptions'
import { formatINR } from '../../utils/formatCurrency'

export function DeliveryOptions({ selectedOption, onSelect, subtotal, error }) {
  return (
    <section className="border-t border-charcoal/12 pt-9">
      <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-walnut">
        Shipping Method
      </p>
      <h2 className="mt-2 font-serif text-[1.85rem] font-normal text-charcoal">
        Delivery Options
      </h2>

      <div className="mt-6 space-y-3.5" role="radiogroup" aria-label="Delivery options">
        {DELIVERY_OPTIONS.map((option) => {
          const isSelected = selectedOption === option.id
          const charge = calculateDeliveryCharge(option.id, subtotal)
          const Icon = option.id === 'express' ? Zap : Truck

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(option.id)}
              className={`flex w-full cursor-pointer items-start justify-between gap-4 border p-5 text-left transition-all duration-300 ${
                isSelected
                  ? 'border-charcoal bg-beige/45'
                  : 'border-charcoal/16 bg-white hover:border-walnut'
              }`}
            >
              <div className="flex items-start gap-4">
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    isSelected ? 'border-deep-walnut' : 'border-charcoal/30'
                  }`}
                >
                  {isSelected && (
                    <span className="h-2.5 w-2.5 rounded-full bg-deep-walnut" />
                  )}
                </span>

                <div>
                  <div className="flex items-center gap-2">
                    <Icon
                      className="h-4 w-4 text-deep-walnut"
                      strokeWidth={1.4}
                    />
                    <span className="font-serif text-[1.35rem] leading-none text-charcoal">
                      {option.label}
                    </span>
                  </div>
                  <p className="mt-1.5 font-sans text-[12px] font-medium tracking-[0.04em] text-walnut">
                    {option.estimate}
                  </p>
                  <p className="mt-1 max-w-md font-sans text-[12.5px] leading-relaxed text-charcoal/68">
                    {option.description}
                  </p>
                </div>
              </div>

              <span className="shrink-0 font-sans text-[13.5px] font-medium text-charcoal">
                {charge === 0 ? (
                  <span className="text-deep-walnut">Free</span>
                ) : (
                  formatINR(charge)
                )}
              </span>
            </button>
          )
        })}
      </div>

      {error && (
        <p role="alert" className="mt-2.5 font-sans text-[12px] text-deep-walnut">
          {error}
        </p>
      )}

      <p className="mt-3 font-sans text-[11.5px] text-charcoal/55">
        Delivery windows are estimates for planning purposes; scheduling is
        confirmed prior to dispatch.
      </p>
    </section>
  )
}
