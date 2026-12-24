import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Tag, X } from 'lucide-react'
import { MOCK_COUPONS } from '../../data/coupons'

export function CouponForm({ appliedCoupon, onApplyCoupon, onRemoveCoupon }) {
  const [code, setCode] = useState('')
  const [feedback, setFeedback] = useState(null)

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = onApplyCoupon(code)
    if (result.ok) {
      setFeedback({ type: 'success', text: result.message })
      setCode('')
    } else {
      setFeedback({ type: 'error', text: result.message })
    }
  }

  const handleRemove = () => {
    onRemoveCoupon()
    setFeedback(null)
  }

  return (
    <div>
      <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-deep-walnut">
        Promo Code
      </p>

      {appliedCoupon ? (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 flex items-center justify-between gap-3 border border-walnut/40 bg-beige/45 px-4 py-3"
        >
          <div className="flex items-center gap-2.5">
            <Tag className="h-4 w-4 shrink-0 text-deep-walnut" strokeWidth={1.45} />
            <div>
              <p className="font-sans text-[12px] font-medium tracking-[0.1em] text-charcoal">
                {appliedCoupon.code}
              </p>
              <p className="font-sans text-[11px] text-deep-walnut">
                {appliedCoupon.description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            aria-label={`Remove coupon ${appliedCoupon.code}`}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center text-charcoal/60 transition-colors hover:text-charcoal"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={code}
            onChange={(event) => {
              setCode(event.target.value)
              if (feedback) setFeedback(null)
            }}
            placeholder="Enter coupon code"
            aria-label="Coupon code"
            className="h-11 min-w-0 flex-1 border border-charcoal/22 bg-white px-3.5 font-sans text-[12.5px] uppercase tracking-[0.08em] text-charcoal placeholder:normal-case placeholder:tracking-normal placeholder:text-charcoal/45 focus:border-deep-walnut focus:outline-none"
          />
          <button
            type="submit"
            className="h-11 shrink-0 cursor-pointer bg-charcoal px-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
          >
            Apply
          </button>
        </form>
      )}

      <AnimatePresence mode="wait">
        {feedback && (
          <motion.p
            key={feedback.text}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`mt-2.5 flex items-center gap-1.5 font-sans text-[11.5px] ${
              feedback.type === 'success' ? 'text-deep-walnut' : 'text-charcoal/80'
            }`}
          >
            {feedback.type === 'success' && (
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            )}
            <span>{feedback.text}</span>
          </motion.p>
        )}
      </AnimatePresence>

      {/* Subtle hint for demo coupons */}
      {!appliedCoupon && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-sans text-[10.5px] uppercase tracking-[0.14em] text-charcoal/50">
            Available:
          </span>
          {MOCK_COUPONS.slice(0, 2).map((coupon) => (
            <button
              key={coupon.code}
              type="button"
              onClick={() => {
                setCode(coupon.code)
                setFeedback(null)
              }}
              className="cursor-pointer font-sans text-[11px] font-medium tracking-[0.08em] text-deep-walnut underline-offset-4 hover:underline"
            >
              {coupon.code}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
