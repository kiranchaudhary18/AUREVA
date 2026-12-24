import { AnimatePresence, motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { AddressForm } from './AddressForm'

export function BillingAddress({
  sameAsDelivery,
  onToggleSame,
  values,
  errors,
  onChange,
}) {
  return (
    <section className="border-t border-charcoal/12 pt-9">
      <div className="flex flex-col gap-3">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-walnut">
          Billing Details
        </p>
        <h2 className="font-serif text-[1.85rem] font-normal text-charcoal">
          Billing Address
        </h2>
      </div>

      <label className="mt-5 inline-flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={sameAsDelivery}
          onChange={(event) => onToggleSame(event.target.checked)}
          className="sr-only"
        />
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
            sameAsDelivery
              ? 'border-deep-walnut bg-deep-walnut text-cream'
              : 'border-charcoal/30 bg-white'
          }`}
        >
          {sameAsDelivery && <Check className="h-3 w-3" strokeWidth={2.2} />}
        </span>
        <span className="font-sans text-[13.5px] text-charcoal">
          Billing address is same as delivery address
        </span>
      </label>

      <AnimatePresence initial={false}>
        {!sameAsDelivery && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-6 border border-charcoal/12 bg-beige/25 p-5 sm:p-7">
              <AddressForm
                prefix="billing"
                values={values}
                errors={errors}
                onChange={onChange}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
