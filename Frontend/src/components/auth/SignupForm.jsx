import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { validateSignupForm } from '../../utils/authValidation'
import { PasswordInput } from './PasswordInput'

export function SignupForm() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const fromState = location.state?.from
  const redirectTo = fromState?.pathname
    ? `${fromState.pathname}${fromState.search || ''}`
    : '/account'
  const showCheckoutPrompt =
    location.state?.reason === 'checkout' ||
    fromState?.pathname === '/checkout'

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleField = (field) => (event) => {
    const value =
      event.target.type === 'checkbox'
        ? event.target.checked
        : event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
    if (submitError) setSubmitError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const validationErrors = validateSignupForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('')
      return
    }

    setErrors({})
    setSubmitError('')
    setIsSubmitting(true)

    const result = await signup(form)
    setIsSubmitting(false)

    if (!result.ok) {
      setSubmitError(result.error)
      return
    }

    navigate(redirectTo, { replace: true })
  }

  const inputClass = (field) =>
    `mt-1.5 h-11 w-full border bg-white px-3.5 font-sans text-[13.5px] text-charcoal placeholder:text-charcoal/40 transition-colors focus:border-deep-walnut focus:outline-none ${
      errors[field] ? 'border-deep-walnut' : 'border-charcoal/20'
    }`

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {showCheckoutPrompt && (
        <div
          role="status"
          className="border border-walnut/45 bg-beige/45 px-4 py-3 font-sans text-[12.5px] leading-relaxed text-charcoal"
        >
          Please sign in or create an account to continue with your order.
        </div>
      )}

      <AnimatePresence initial={false}>
        {submitError && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="border border-deep-walnut/45 bg-beige/55 px-4 py-3 font-sans text-[12.5px] text-deep-walnut"
          >
            {submitError}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full Name */}
      <div>
        <label
          htmlFor="signup-fullName"
          className="block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70"
        >
          Full Name
        </label>
        <input
          id="signup-fullName"
          type="text"
          autoComplete="name"
          value={form.fullName}
          onChange={handleField('fullName')}
          placeholder="e.g. Ananya Mehta"
          aria-invalid={Boolean(errors.fullName)}
          className={inputClass('fullName')}
        />
        {errors.fullName && (
          <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
            {errors.fullName}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label
          htmlFor="signup-email"
          className="block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70"
        >
          Email Address
        </label>
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleField('email')}
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          className={inputClass('email')}
        />
        {errors.email && (
          <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
            {errors.email}
          </p>
        )}
      </div>

      {/* Mobile */}
      <div>
        <label
          htmlFor="signup-phone"
          className="block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70"
        >
          Mobile Number
        </label>
        <input
          id="signup-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={form.phone}
          onChange={handleField('phone')}
          placeholder="10-digit Indian mobile number"
          aria-invalid={Boolean(errors.phone)}
          className={inputClass('phone')}
        />
        {errors.phone && (
          <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
            {errors.phone}
          </p>
        )}
      </div>

      {/* Password */}
      <PasswordInput
        id="signup-password"
        label="Password"
        value={form.password}
        onChange={handleField('password')}
        error={errors.password}
        placeholder="Create a strong password"
        autoComplete="new-password"
        showStrength
      />

      {/* Confirm Password */}
      <PasswordInput
        id="signup-confirmPassword"
        label="Confirm Password"
        value={form.confirmPassword}
        onChange={handleField('confirmPassword')}
        error={errors.confirmPassword}
        placeholder="Re-enter your password"
        autoComplete="new-password"
      />

      {/* Terms */}
      <div className="pt-1">
        <label className="inline-flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={form.acceptTerms}
            onChange={handleField('acceptTerms')}
            className="sr-only"
          />
          <span
            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
              form.acceptTerms
                ? 'border-deep-walnut bg-deep-walnut text-cream'
                : errors.acceptTerms
                  ? 'border-deep-walnut bg-white'
                  : 'border-charcoal/30 bg-white'
            }`}
          >
            {form.acceptTerms && <Check className="h-3 w-3" strokeWidth={2.2} />}
          </span>
          <span className="font-sans text-[12.5px] leading-snug text-charcoal/80">
            I agree to the{' '}
            <Link to="/terms" className="text-deep-walnut underline underline-offset-4">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="text-deep-walnut underline underline-offset-4">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {errors.acceptTerms && (
          <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
            {errors.acceptTerms}
          </p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="group mt-2 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
        {!isSubmitting && (
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.5}
          />
        )}
      </button>

      {/* Link to Login (preserves checkout return destination) */}
      <p className="pt-2 text-center font-sans text-[13px] text-charcoal/72">
        Already have an account?{' '}
        <Link
          to="/login"
          state={location.state}
          className="font-medium text-deep-walnut underline-offset-4 hover:underline"
        >
          Sign In
        </Link>
      </p>
    </form>
  )
}
