import { Link } from 'react-router-dom'
import { ArrowRight, Lock, ShieldCheck, Truck } from 'lucide-react'
import { formatINR } from '../../utils/formatCurrency'
import { CouponForm } from './CouponForm'

export function CartSummary({
  totals,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  itemCount,
}) {
  const hasProductDiscount = totals.productDiscount > 0
  const displaySubtotal = hasProductDiscount ? totals.mrpTotal : totals.subtotal

  return (
    <aside className="lg:sticky lg:top-[108px]">
      <div className="border border-charcoal/14 bg-beige/35 p-6 sm:p-8">
        <div className="flex items-baseline justify-between border-b border-charcoal/12 pb-4">
          <h2 className="font-serif text-[1.75rem] font-normal text-charcoal">
            Order Summary
          </h2>
          <span className="font-sans text-[11.5px] text-charcoal/60">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Price Breakdown */}
        <dl className="mt-6 space-y-3.5 font-sans text-[13.5px]">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-charcoal/75">Subtotal</dt>
            <dd className="font-medium text-charcoal">
              {formatINR(displaySubtotal)}
            </dd>
          </div>

          {hasProductDiscount && (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-charcoal/75">Discount</dt>
              <dd className="font-medium text-deep-walnut">
                &minus;{formatINR(totals.productDiscount)}
              </dd>
            </div>
          )}

          {totals.couponDiscount > 0 && appliedCoupon && (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-charcoal/75">
                Coupon ({appliedCoupon.code})
              </dt>
              <dd className="font-medium text-deep-walnut">
                &minus;{formatINR(totals.couponDiscount)}
              </dd>
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <dt className="text-charcoal/75">Delivery</dt>
            <dd className="font-medium text-charcoal">
              {totals.shippingFee === 0 ? (
                <span className="text-deep-walnut">Free</span>
              ) : (
                formatINR(totals.shippingFee)
              )}
            </dd>
          </div>
        </dl>

        {/* Coupon Section */}
        <div className="my-6 border-y border-charcoal/12 py-6">
          <CouponForm
            appliedCoupon={appliedCoupon}
            onApplyCoupon={onApplyCoupon}
            onRemoveCoupon={onRemoveCoupon}
          />
        </div>

        {/* Total */}
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <p className="font-serif text-[1.45rem] font-normal text-charcoal">
              Total
            </p>
            <p className="mt-0.5 font-sans text-[11px] text-charcoal/55">
              Inclusive of all taxes
            </p>
          </div>
          <p className="font-sans text-[1.45rem] font-medium tracking-[0.01em] text-charcoal">
            {formatINR(totals.total)}
          </p>
        </div>

        {/* Checkout CTA */}
        <div className="mt-7 space-y-3">
          <Link
            to="/checkout"
            className="group inline-flex h-13 w-full items-center justify-center gap-2.5 bg-charcoal px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>

          <Link
            to="/shop"
            className="inline-flex h-11 w-full items-center justify-center border border-charcoal/20 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors duration-300 hover:border-charcoal"
          >
            Continue Shopping
          </Link>
        </div>

        {/* Subtle Reassurance */}
        <div className="mt-6 space-y-2.5 border-t border-charcoal/10 pt-5 font-sans text-[11.5px] text-charcoal/65">
          <div className="flex items-center gap-2.5">
            <Truck className="h-3.5 w-3.5 shrink-0 text-walnut" strokeWidth={1.4} />
            <span>White-glove in-room placement available</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-walnut" strokeWidth={1.4} />
            <span>10-year structural warranty on solid wood frames</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Lock className="h-3.5 w-3.5 shrink-0 text-walnut" strokeWidth={1.4} />
            <span>Secure checkout powered by Razorpay</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
