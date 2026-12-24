import { AnimatePresence, motion } from 'framer-motion'
import { INDIAN_STATES } from '../../data/deliveryOptions'

function FieldError({ message, id }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.2 }}
          className="mt-1.5 font-sans text-[11.5px] text-deep-walnut"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  )
}

export function AddressForm({
  prefix = 'delivery',
  values,
  errors = {},
  onChange,
}) {
  const inputClass = (field) =>
    `mt-1.5 h-11 w-full border bg-white px-3.5 font-sans text-[13.5px] text-charcoal placeholder:text-charcoal/40 transition-colors focus:border-deep-walnut focus:outline-none ${
      errors[field] ? 'border-deep-walnut' : 'border-charcoal/20'
    }`

  const labelClass =
    'block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70'

  const handleField = (field) => (event) => {
    onChange(field, event.target.value)
  }

  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
      {/* Full Name */}
      <div className="sm:col-span-2">
        <label htmlFor={`${prefix}-fullName`} className={labelClass}>
          Full Name *
        </label>
        <input
          id={`${prefix}-fullName`}
          type="text"
          autoComplete="name"
          value={values.fullName}
          onChange={handleField('fullName')}
          placeholder="e.g. Ananya Mehta"
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? `${prefix}-fullName-err` : undefined}
          className={inputClass('fullName')}
        />
        <FieldError id={`${prefix}-fullName-err`} message={errors.fullName} />
      </div>

      {/* Email */}
      <div>
        <label htmlFor={`${prefix}-email`} className={labelClass}>
          Email Address *
        </label>
        <input
          id={`${prefix}-email`}
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleField('email')}
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? `${prefix}-email-err` : undefined}
          className={inputClass('email')}
        />
        <FieldError id={`${prefix}-email-err`} message={errors.email} />
      </div>

      {/* Mobile */}
      <div>
        <label htmlFor={`${prefix}-phone`} className={labelClass}>
          Mobile Number *
        </label>
        <input
          id={`${prefix}-phone`}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={handleField('phone')}
          placeholder="10-digit mobile number"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? `${prefix}-phone-err` : undefined}
          className={inputClass('phone')}
        />
        <FieldError id={`${prefix}-phone-err`} message={errors.phone} />
      </div>

      {/* Building */}
      <div className="sm:col-span-2">
        <label htmlFor={`${prefix}-building`} className={labelClass}>
          House / Flat / Building *
        </label>
        <input
          id={`${prefix}-building`}
          type="text"
          autoComplete="address-line1"
          value={values.building}
          onChange={handleField('building')}
          placeholder="Apartment, floor, building name"
          aria-invalid={Boolean(errors.building)}
          aria-describedby={errors.building ? `${prefix}-building-err` : undefined}
          className={inputClass('building')}
        />
        <FieldError id={`${prefix}-building-err`} message={errors.building} />
      </div>

      {/* Street */}
      <div>
        <label htmlFor={`${prefix}-street`} className={labelClass}>
          Street / Area *
        </label>
        <input
          id={`${prefix}-street`}
          type="text"
          autoComplete="address-line2"
          value={values.street}
          onChange={handleField('street')}
          placeholder="Street name, locality"
          aria-invalid={Boolean(errors.street)}
          aria-describedby={errors.street ? `${prefix}-street-err` : undefined}
          className={inputClass('street')}
        />
        <FieldError id={`${prefix}-street-err`} message={errors.street} />
      </div>

      {/* Landmark */}
      <div>
        <label htmlFor={`${prefix}-landmark`} className={labelClass}>
          Landmark <span className="font-normal normal-case text-charcoal/45">(Optional)</span>
        </label>
        <input
          id={`${prefix}-landmark`}
          type="text"
          value={values.landmark}
          onChange={handleField('landmark')}
          placeholder="Near park, café, or crossroad"
          className={inputClass('landmark')}
        />
      </div>

      {/* City */}
      <div>
        <label htmlFor={`${prefix}-city`} className={labelClass}>
          City *
        </label>
        <input
          id={`${prefix}-city`}
          type="text"
          autoComplete="address-level2"
          value={values.city}
          onChange={handleField('city')}
          placeholder="e.g. Mumbai"
          aria-invalid={Boolean(errors.city)}
          aria-describedby={errors.city ? `${prefix}-city-err` : undefined}
          className={inputClass('city')}
        />
        <FieldError id={`${prefix}-city-err`} message={errors.city} />
      </div>

      {/* State */}
      <div>
        <label htmlFor={`${prefix}-state`} className={labelClass}>
          State *
        </label>
        <select
          id={`${prefix}-state`}
          autoComplete="address-level1"
          value={values.state}
          onChange={handleField('state')}
          aria-invalid={Boolean(errors.state)}
          aria-describedby={errors.state ? `${prefix}-state-err` : undefined}
          className={`${inputClass('state')} cursor-pointer`}
        >
          <option value="">Select state</option>
          {INDIAN_STATES.map((state) => (
            <option key={state} value={state}>
              {state}
            </option>
          ))}
        </select>
        <FieldError id={`${prefix}-state-err`} message={errors.state} />
      </div>

      {/* PIN Code */}
      <div>
        <label htmlFor={`${prefix}-pinCode`} className={labelClass}>
          PIN Code *
        </label>
        <input
          id={`${prefix}-pinCode`}
          type="text"
          inputMode="numeric"
          maxLength={6}
          autoComplete="postal-code"
          value={values.pinCode}
          onChange={(event) =>
            onChange('pinCode', event.target.value.replace(/\D/g, '').slice(0, 6))
          }
          placeholder="6-digit PIN code"
          aria-invalid={Boolean(errors.pinCode)}
          aria-describedby={errors.pinCode ? `${prefix}-pinCode-err` : undefined}
          className={inputClass('pinCode')}
        />
        <FieldError id={`${prefix}-pinCode-err`} message={errors.pinCode} />
      </div>

      {/* Country */}
      <div>
        <label htmlFor={`${prefix}-country`} className={labelClass}>
          Country *
        </label>
        <input
          id={`${prefix}-country`}
          type="text"
          autoComplete="country-name"
          value={values.country}
          onChange={handleField('country')}
          aria-invalid={Boolean(errors.country)}
          aria-describedby={errors.country ? `${prefix}-country-err` : undefined}
          className={inputClass('country')}
        />
        <FieldError id={`${prefix}-country-err`} message={errors.country} />
      </div>
    </div>
  )
}
