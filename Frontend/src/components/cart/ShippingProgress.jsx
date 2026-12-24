import { motion } from 'framer-motion'
import { CheckCircle2, Truck } from 'lucide-react'
import { formatINR } from '../../utils/formatCurrency'

export function ShippingProgress({
  subtotal,
  threshold,
  qualifies,
  amountRemaining,
}) {
  const progress = Math.min(100, Math.round((subtotal / threshold) * 100))

  return (
    <div className="border border-charcoal/12 bg-beige/40 px-5 py-4 sm:px-6">
      <div className="flex items-center gap-3">
        {qualifies ? (
          <CheckCircle2
            className="h-[18px] w-[18px] shrink-0 text-deep-walnut"
            strokeWidth={1.5}
          />
        ) : (
          <Truck
            className="h-[18px] w-[18px] shrink-0 text-walnut"
            strokeWidth={1.45}
          />
        )}
        <p className="font-sans text-[13px] tracking-[0.02em] text-charcoal">
          {qualifies ? (
            <>
              <span className="font-medium text-deep-walnut">
                Congratulations!
              </span>{' '}
              You&apos;ve unlocked free delivery.
            </>
          ) : (
            <>
              You&apos;re{' '}
              <span className="font-medium text-deep-walnut">
                {formatINR(amountRemaining)}
              </span>{' '}
              away from free delivery.
            </>
          )}
        </p>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden bg-cream">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={`h-full transition-colors duration-300 ${
            qualifies ? 'bg-deep-walnut' : 'bg-walnut'
          }`}
        />
      </div>
    </div>
  )
}
