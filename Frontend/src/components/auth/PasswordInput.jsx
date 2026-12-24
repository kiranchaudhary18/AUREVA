import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye, EyeOff } from 'lucide-react'
import { evaluatePasswordStrength } from '../../utils/authValidation'

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  error,
  placeholder = 'Enter password',
  autoComplete = 'current-password',
  showStrength = false,
}) {
  const [visible, setVisible] = useState(false)
  const strength = showStrength ? evaluatePasswordStrength(value) : null

  const barColors = [
    'bg-beige',
    'bg-walnut/50',
    'bg-walnut',
    'bg-deep-walnut',
    'bg-charcoal',
  ]

  return (
    <div>
      <label
        htmlFor={id}
        className="block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70"
      >
        {label}
      </label>

      <div className="relative mt-1.5">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          className={`h-11 w-full border bg-white pl-3.5 pr-11 font-sans text-[13.5px] text-charcoal placeholder:text-charcoal/40 transition-colors focus:border-deep-walnut focus:outline-none ${
            error ? 'border-deep-walnut' : 'border-charcoal/20'
          }`}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-0 top-0 inline-flex h-11 w-11 cursor-pointer items-center justify-center text-charcoal/55 transition-colors hover:text-charcoal"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" strokeWidth={1.45} />
          ) : (
            <Eye className="h-4 w-4" strokeWidth={1.45} />
          )}
        </button>
      </div>

      {/* Optional Password Strength Feedback */}
      {showStrength && value && strength && (
        <motion.div
          initial={{ opacity: 0, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2.5 space-y-1.5"
        >
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((level) => (
              <div
                key={level}
                className={`h-1 transition-colors duration-300 ${
                  level <= strength.score
                    ? barColors[strength.score]
                    : 'bg-beige'
                }`}
              />
            ))}
          </div>
          <p className="font-sans text-[11px] text-charcoal/62">
            Strength:{' '}
            <span className="font-medium text-deep-walnut">
              {strength.label}
            </span>{' '}
            <span className="text-charcoal/48">
              &bull; 8+ chars, uppercase, lowercase &amp; number
            </span>
          </p>
        </motion.div>
      )}

      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-err`}
            role="alert"
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-1.5 font-sans text-[11.5px] text-deep-walnut"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
