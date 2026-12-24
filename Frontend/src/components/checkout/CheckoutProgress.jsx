import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

const STEPS = [
  { id: 1, label: 'Shopping Cart', to: '/cart' },
  { id: 2, label: 'Delivery Details', to: '/checkout' },
  { id: 3, label: 'Order Confirmation', to: null },
]

export function CheckoutProgress({ currentStep = 2 }) {
  const progressPercent = currentStep === 1 ? 0 : currentStep === 2 ? 50 : 100

  return (
    <nav aria-label="Checkout progress" className="mx-auto w-full max-w-2xl py-2">
      <div className="relative flex items-start justify-between">
        {/* Track Background */}
        <div
          aria-hidden="true"
          className="absolute left-5 right-5 top-4 h-px bg-charcoal/18"
        />
        {/* Active Progress Fill */}
        <motion.div
          aria-hidden="true"
          initial={{ width: 0 }}
          animate={{ width: `calc(${progressPercent}% - ${progressPercent === 100 ? 40 : 20}px)` }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-5 top-4 h-px bg-deep-walnut"
        />

        {STEPS.map((step) => {
          const isCompleted = step.id < currentStep
          const isCurrent = step.id === currentStep

          const content = (
            <div className="relative z-10 flex flex-col items-center text-center">
              <span
                className={`flex h-8 w-8 items-center justify-center border font-sans text-[11px] font-medium transition-colors duration-300 ${
                  isCompleted
                    ? 'border-deep-walnut bg-deep-walnut text-cream'
                    : isCurrent
                      ? 'border-charcoal bg-charcoal text-cream'
                      : 'border-charcoal/25 bg-cream text-charcoal/50'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                ) : (
                  step.id
                )}
              </span>

              <span
                className={`mt-2.5 font-sans text-[10px] uppercase tracking-[0.16em] sm:text-[11px] ${
                  isCurrent
                    ? 'font-semibold text-charcoal'
                    : isCompleted
                      ? 'text-deep-walnut'
                      : 'text-charcoal/48'
                }`}
              >
                {step.label}
              </span>
            </div>
          )

          if (step.to && isCompleted) {
            return (
              <Link
                key={step.id}
                to={step.to}
                className="transition-opacity hover:opacity-80"
              >
                {content}
              </Link>
            )
          }

          return (
            <div
              key={step.id}
              aria-current={isCurrent ? 'step' : undefined}
            >
              {content}
            </div>
          )
        })}
      </div>
    </nav>
  )
}
