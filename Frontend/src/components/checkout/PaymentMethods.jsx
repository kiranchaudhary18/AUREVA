import { Banknote, CreditCard } from 'lucide-react'

export function PaymentMethods({
  selectedMethod,
  onSelect,
  availableMethods = ['cod'],
}) {
  const canOnline = availableMethods.includes('online')
  const canCod = availableMethods.includes('cod')

  return (
    <section className="border-t border-charcoal/12 pt-9">
      <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-walnut">
        Payment
      </p>
      <h2 className="mt-2 font-serif text-[1.85rem] font-normal text-charcoal">
        Payment Method
      </h2>

      <div className="mt-6 space-y-3.5" role="radiogroup" aria-label="Payment method">
        {/* Online Payment (Razorpay) */}
        <button
          type="button"
          role="radio"
          aria-checked={selectedMethod === 'online'}
          aria-disabled={!canOnline}
          disabled={!canOnline}
          onClick={() => canOnline && onSelect('online')}
          className={`flex w-full items-start justify-between gap-4 border p-5 text-left transition-all duration-300 ${
            !canOnline
              ? 'cursor-not-allowed border-charcoal/12 bg-beige/20 opacity-70'
              : selectedMethod === 'online'
                ? 'cursor-pointer border-charcoal bg-beige/45'
                : 'cursor-pointer border-charcoal/16 bg-white hover:border-walnut'
          }`}
        >
          <div className="flex items-start gap-4">
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                selectedMethod === 'online' && canOnline
                  ? 'border-deep-walnut'
                  : 'border-charcoal/30'
              }`}
            >
              {selectedMethod === 'online' && canOnline && (
                <span className="h-2.5 w-2.5 rounded-full bg-deep-walnut" />
              )}
            </span>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <CreditCard
                  className="h-4 w-4 text-deep-walnut"
                  strokeWidth={1.4}
                />
                <span className="font-serif text-[1.35rem] leading-none text-charcoal">
                  Online Payment (Razorpay)
                </span>
                {!canOnline && (
                  <span className="bg-charcoal/12 px-2 py-0.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-charcoal/70">
                    Unavailable
                  </span>
                )}
              </div>
              <p className="mt-2 font-sans text-[12.5px] leading-relaxed text-charcoal/70">
                {canOnline
                  ? 'Pay securely via UPI, cards, or net banking. Every payment is verified server-side before confirming your order.'
                  : 'Online payments are currently unavailable on this server.'}
              </p>
            </div>
          </div>
        </button>

        {/* Cash on Delivery */}
        <button
          type="button"
          role="radio"
          aria-checked={selectedMethod === 'cod'}
          aria-disabled={!canCod}
          disabled={!canCod}
          onClick={() => canCod && onSelect('cod')}
          className={`flex w-full items-start justify-between gap-4 border p-5 text-left transition-all duration-300 ${
            !canCod
              ? 'cursor-not-allowed border-charcoal/12 bg-beige/20 opacity-70'
              : selectedMethod === 'cod'
                ? 'cursor-pointer border-charcoal bg-beige/45'
                : 'cursor-pointer border-charcoal/16 bg-white hover:border-walnut'
          }`}
        >
          <div className="flex items-start gap-4">
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                selectedMethod === 'cod' && canCod
                  ? 'border-deep-walnut'
                  : 'border-charcoal/30'
              }`}
            >
              {selectedMethod === 'cod' && canCod && (
                <span className="h-2.5 w-2.5 rounded-full bg-deep-walnut" />
              )}
            </span>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Banknote
                  className="h-4 w-4 text-deep-walnut"
                  strokeWidth={1.4}
                />
                <span className="font-serif text-[1.35rem] leading-none text-charcoal">
                  Cash on Delivery
                </span>
                {!canCod && (
                  <span className="bg-charcoal/12 px-2 py-0.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-charcoal/70">
                    Unavailable
                  </span>
                )}
              </div>
              <p className="mt-2 font-sans text-[12.5px] leading-relaxed text-charcoal/70">
                {canCod
                  ? 'Pay upon delivery at your residence once your pieces arrive.'
                  : 'Cash on Delivery is currently not enabled.'}
              </p>
            </div>
          </div>
        </button>
      </div>
    </section>
  )
}
