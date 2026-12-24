import { motion } from 'framer-motion'
import { Check, XCircle } from 'lucide-react'

const TIMELINE_STEPS = ['Order Placed', 'Processing', 'Shipped', 'Delivered']

export function OrderTimeline({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-3 border border-charcoal/18 bg-beige/40 px-5 py-4">
        <XCircle className="h-5 w-5 shrink-0 text-deep-walnut" strokeWidth={1.45} />
        <div>
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-deep-walnut">
            Order Cancelled
          </p>
          <p className="mt-0.5 font-sans text-[12.5px] text-charcoal/70">
            This demo order was marked as cancelled.
          </p>
        </div>
      </div>
    )
  }

  const activeStepIndex = Math.max(0, TIMELINE_STEPS.indexOf(status))
  const progressPercent = (activeStepIndex / (TIMELINE_STEPS.length - 1)) * 100

  return (
    <div className="py-2">
      <div className="relative grid grid-cols-4 gap-2">
        {/* Background Rail */}
        <div
          aria-hidden="true"
          className="absolute left-[12.5%] right-[12.5%] top-4 h-px bg-charcoal/16"
        />
        {/* Active Progress Rail */}
        <motion.div
          aria-hidden="true"
          initial={{ width: 0 }}
          animate={{ width: `calc(${progressPercent}% * 0.75)` }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-[12.5%] top-4 h-px bg-deep-walnut"
        />

        {TIMELINE_STEPS.map((label, idx) => {
          const isCompleted = idx < activeStepIndex
          const isCurrent = idx === activeStepIndex

          return (
            <div
              key={label}
              className="relative z-10 flex flex-col items-center text-center"
            >
              <span
                className={`flex h-8 w-8 items-center justify-center border font-sans text-[11px] font-medium transition-colors ${
                  isCompleted
                    ? 'border-deep-walnut bg-deep-walnut text-cream'
                    : isCurrent
                      ? 'border-charcoal bg-charcoal text-cream'
                      : 'border-charcoal/22 bg-cream text-charcoal/45'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                ) : (
                  idx + 1
                )}
              </span>

              <span
                className={`mt-2.5 font-sans text-[10px] uppercase tracking-[0.14em] sm:text-[11px] ${
                  isCurrent
                    ? 'font-semibold text-charcoal'
                    : isCompleted
                      ? 'text-deep-walnut'
                      : 'text-charcoal/45'
                }`}
              >
                {label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
