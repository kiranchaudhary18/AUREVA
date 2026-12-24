import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { EMPTY_ADDRESS } from '../../data/deliveryOptions'
import { useLockBodyScroll } from '../../hooks/useScrollState'
import { validateAddress } from '../../utils/addressValidation'
import { AddressForm as SharedAddressFields } from '../checkout/AddressForm'

/**
 * Modal address editor reusing checkout's AddressForm and validation rules.
 */
export function AccountAddressModal({ isOpen, initialAddress, onClose, onSave }) {
  const [values, setValues] = useState(EMPTY_ADDRESS)
  const [isDefault, setIsDefault] = useState(false)
  const [errors, setErrors] = useState({})

  useLockBodyScroll(isOpen)

  useEffect(() => {
    if (!isOpen) return
    if (initialAddress) {
      setValues({ ...EMPTY_ADDRESS, ...initialAddress })
      setIsDefault(Boolean(initialAddress.isDefault))
    } else {
      setValues(EMPTY_ADDRESS)
      setIsDefault(false)
    }
    setErrors({})
  }, [isOpen, initialAddress])

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  const handleFieldChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationErrors = validateAddress(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSave({
      ...values,
      id: initialAddress?.id || `addr-${Date.now()}`,
      isDefault,
    })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-address-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.button
            type="button"
            aria-label="Close address dialog"
            onClick={onClose}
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
            className="relative z-10 max-h-[90svh] w-full max-w-2xl overflow-y-auto border border-charcoal/15 bg-cream p-6 shadow-[0_24px_64px_rgba(41,37,31,0.22)] sm:p-9"
          >
            <div className="flex items-start justify-between gap-4 border-b border-charcoal/12 pb-4">
              <div>
                <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.22em] text-walnut">
                  Address Book
                </p>
                <h2
                  id="account-address-title"
                  className="mt-1 font-serif text-[1.9rem] font-normal text-charcoal"
                >
                  {initialAddress ? 'Edit Address' : 'Add New Address'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-charcoal/65 hover:text-charcoal"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
              <SharedAddressFields
                prefix="account-addr"
                values={values}
                errors={errors}
                onChange={handleFieldChange}
              />

              <label className="inline-flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
                    isDefault
                      ? 'border-deep-walnut bg-deep-walnut text-cream'
                      : 'border-charcoal/30 bg-white'
                  }`}
                >
                  {isDefault && <Check className="h-3 w-3" strokeWidth={2.2} />}
                </span>
                <span className="font-sans text-[13px] text-charcoal">
                  Set as default delivery address
                </span>
              </label>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  className="cursor-pointer bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
                >
                  {initialAddress ? 'Save Address' : 'Add Address'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer border border-charcoal/25 px-6 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
