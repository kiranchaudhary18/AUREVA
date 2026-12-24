import { ArrowRight, Lock } from 'lucide-react'
import { formatINR } from '../../utils/formatCurrency'

export function OrderReview({
  items,
  mrpTotal,
  subtotal,
  productDiscount,
  couponDiscount,
  appliedCoupon,
  deliveryCharge,
  deliveryLabel,
  total,
  onPlaceOrder,
  isSubmitting,
}) {
  const hasProductDiscount = productDiscount > 0
  const displaySubtotal = hasProductDiscount ? mrpTotal : subtotal

  return (
    <aside className="lg:sticky lg:top-[108px]">
      <div className="border border-charcoal/14 bg-beige/35 p-6 sm:p-8">
        <div className="flex items-baseline justify-between border-b border-charcoal/12 pb-4">
          <h2 className="font-serif text-[1.75rem] font-normal text-charcoal">
            Order Review
          </h2>
          <span className="font-sans text-[11.5px] text-charcoal/60">
            {items.reduce((sum, i) => sum + i.quantity, 0)}{' '}
            {items.reduce((sum, i) => sum + i.quantity, 0) === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Cart Items */}
        <ul className="max-h-[340px] divide-y divide-charcoal/10 overflow-y-auto pr-1">
          {items.map((item) => {
            const variantText = [
              item.selectedColor,
              item.selectedMaterial,
              item.selectedSize,
            ]
              .filter(Boolean)
              .join(' · ')

            return (
              <li key={item.variantKey} className="flex gap-4 py-4">
                <div className="relative h-18 w-18 shrink-0 overflow-hidden bg-white">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute right-0 top-0 bg-charcoal px-1.5 py-0.5 font-sans text-[9.5px] font-medium text-cream">
                    &times;{item.quantity}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-[1.12rem] leading-snug text-charcoal">
                    {item.name}
                  </p>
                  {variantText && (
                    <p className="mt-0.5 truncate font-sans text-[11px] text-charcoal/60">
                      {variantText}
                    </p>
                  )}
                  <div className="mt-1.5 flex items-baseline justify-between gap-2 font-sans text-[12px]">
                    <span className="text-charcoal/58">
                      {formatINR(item.price)} &times; {item.quantity}
                    </span>
                    <span className="font-medium text-charcoal">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        {/* Totals */}
        <dl className="mt-4 space-y-3 border-t border-charcoal/12 pt-5 font-sans text-[13.5px]">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-charcoal/75">Subtotal</dt>
            <dd className="font-medium text-charcoal">
              {formatINR(displaySubtotal)}
            </dd>
          </div>

          {hasProductDiscount && (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-charcoal/75">Product Discount</dt>
              <dd className="font-medium text-deep-walnut">
                &minus;{formatINR(productDiscount)}
              </dd>
            </div>
          )}

          {couponDiscount > 0 && appliedCoupon && (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-charcoal/75">
                Coupon ({appliedCoupon.code})
              </dt>
              <dd className="font-medium text-deep-walnut">
                &minus;{formatINR(couponDiscount)}
              </dd>
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <dt className="text-charcoal/75">{deliveryLabel || 'Delivery'}</dt>
            <dd className="font-medium text-charcoal">
              {deliveryCharge === 0 ? (
                <span className="text-deep-walnut">Free</span>
              ) : (
                formatINR(deliveryCharge)
              )}
            </dd>
          </div>
        </dl>

        {/* Final Payable Total */}
        <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-charcoal/14 pt-5">
          <div>
            <p className="font-serif text-[1.45rem] font-normal text-charcoal">
              Total Payable
            </p>
            <p className="mt-0.5 font-sans text-[11px] text-charcoal/55">
              Inclusive of all taxes
            </p>
          </div>
          <p className="font-sans text-[1.45rem] font-medium tracking-[0.01em] text-charcoal">
            {formatINR(total)}
          </p>
        </div>

        {/* Place Order CTA */}
        <button
          type="button"
          onClick={onPlaceOrder}
          disabled={isSubmitting || items.length === 0}
          className="group mt-7 inline-flex h-13 w-full cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>{isSubmitting ? 'Processing...' : 'Place Order'}</span>
          {!isSubmitting && (
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          )}
        </button>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center font-sans text-[11px] text-charcoal/58">
          <Lock className="h-3 w-3 shrink-0 text-walnut" strokeWidth={1.5} />
          <span>Secure checkout powered by Razorpay</span>
        </p>
      </div>
    </aside>
  )
}
