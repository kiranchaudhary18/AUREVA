import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useLockBodyScroll } from '../../hooks/useScrollState'
import { formatINR } from '../../utils/formatCurrency'

export function OrderConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  isSubmitting,
  customerName,
  deliveryAddress,
  deliveryOption,
  itemCount,
  total,
  paymentMethod = 'online',
}) {
  const isOnline = paymentMethod === 'online'
  useLockBodyScroll(isOpen)

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, isSubmitting])

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-order-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.button
            type="button"
            aria-label="Close confirmation dialog"
            onClick={() => !isSubmitting && onClose()}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-charcoal/50"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-lg border border-charcoal/15 bg-cream p-7 shadow-[0_24px_64px_rgba(41,37,31,0.22)] sm:p-9"
          >
            <button
              type="button"
              onClick={() => !isSubmitting && onClose()}
              aria-label="Close"
              className="absolute right-4 top-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center text-charcoal/65 transition-colors hover:text-charcoal"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.24em] text-walnut">
              Final Review
            </p>
            <h2
              id="confirm-order-title"
              className="mt-2 font-serif text-[2rem] font-normal text-charcoal"
            >
              {isOnline ? 'Proceed to Payment' : 'Confirm Your Order'}
            </h2>

            <dl className="mt-6 space-y-3 border-y border-charcoal/12 py-5 font-sans text-[13px]">
              <div className="flex justify-between gap-4">
                <dt className="text-charcoal/60">Recipient</dt>
                <dd className="text-right font-medium text-charcoal">
                  {customerName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 text-charcoal/60">Deliver To</dt>
                <dd className="max-w-[260px] text-right text-charcoal">
                  {deliveryAddress.building}, {deliveryAddress.street},{' '}
                  {deliveryAddress.city}, {deliveryAddress.state} &ndash;{' '}
                  {deliveryAddress.pinCode}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-charcoal/60">Method</dt>
                <dd className="text-right text-charcoal">
                  {deliveryOption.label} ({deliveryOption.estimate})
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-charcoal/60">Payment</dt>
                <dd className="text-right text-charcoal">
                  {isOnline ? 'Online Payment (Razorpay)' : 'Cash on Delivery'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 pt-2 font-medium">
                <dt className="text-charcoal">
                  Total ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                </dt>
                <dd className="text-[15px] text-deep-walnut">
                  {formatINR(total)}
                </dd>
              </div>
            </dl>

            <p className="mt-4 font-sans text-[11.5px] leading-relaxed text-charcoal/62">
              {isOnline
                ? 'You will be redirected to Razorpay Checkout. Your order is confirmed only after server-side signature verification.'
                : 'Your order will be confirmed immediately and payable upon delivery.'}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onConfirm}
                className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 bg-charcoal px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-55"
              >
                <Check className="h-4 w-4" strokeWidth={1.6} />
                <span>
                  {isSubmitting
                    ? 'Processing...'
                    : isOnline
                      ? 'Pay Now'
                      : 'Confirm Order'}
                </span>
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="inline-flex h-12 cursor-pointer items-center justify-center border border-charcoal/25 px-6 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal"
              >
                Edit Details
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
