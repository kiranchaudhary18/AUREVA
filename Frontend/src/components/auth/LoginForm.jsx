import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { validateLoginForm } from '../../utils/authValidation'
import { PasswordInput } from './PasswordInput'

export function LoginForm() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const fromState = location.state?.from
  const redirectTo = fromState?.pathname
    ? `${fromState.pathname}${fromState.search || ''}`
    : '/'
  const showCheckoutPrompt =
    location.state?.reason === 'checkout' ||
    fromState?.pathname === '/checkout'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const validationErrors = validateLoginForm({ email, password })
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setAuthError('')
      return
    }

    setErrors({})
    setAuthError('')
    setIsSubmitting(true)

    const result = await login({ email, password, rememberMe })
    setIsSubmitting(false)

    if (!result.ok) {
      setAuthError(result.error)
      return
    }

    navigate(redirectTo, { replace: true })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {showCheckoutPrompt && (
        <div
          role="status"
          className="border border-walnut/45 bg-beige/45 px-4 py-3 font-sans text-[12.5px] leading-relaxed text-charcoal"
        >
          Please sign in or create an account to continue with your order.
        </div>
      )}

      <AnimatePresence initial={false}>
        {authError && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="border border-deep-walnut/45 bg-beige/55 px-4 py-3 font-sans text-[12.5px] text-deep-walnut"
          >
            {authError}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Email */}
      <div>
        <label
          htmlFor="login-email"
          className="block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70"
        >
          Email Address
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (errors.email) setErrors((p) => ({ ...p, email: '' }))
            if (authError) setAuthError('')
          }}
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          className={`mt-1.5 h-11 w-full border bg-white px-3.5 font-sans text-[13.5px] text-charcoal placeholder:text-charcoal/40 transition-colors focus:border-deep-walnut focus:outline-none ${
            errors.email ? 'border-deep-walnut' : 'border-charcoal/20'
          }`}
        />
        {errors.email && (
          <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
            {errors.email}
          </p>
        )}
      </div>

      {/* Password */}
      <PasswordInput
        id="login-password"
        label="Password"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value)
          if (errors.password) setErrors((p) => ({ ...p, password: '' }))
          if (authError) setAuthError('')
        }}
        error={errors.password}
        placeholder="Enter your password"
        autoComplete="current-password"
      />

      {/* Remember Me & Forgot Password */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <label className="inline-flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="sr-only"
          />
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors ${
              rememberMe
                ? 'border-deep-walnut bg-deep-walnut text-cream'
                : 'border-charcoal/30 bg-white'
            }`}
          >
            {rememberMe && <Check className="h-3 w-3" strokeWidth={2.2} />}
          </span>
          <span className="font-sans text-[12.5px] text-charcoal/80">
            Remember me
          </span>
        </label>

        <Link
          to="/forgot-password"
          className="font-sans text-[12px] text-deep-walnut underline-offset-4 transition-colors hover:text-charcoal hover:underline"
        >
          Forgot Password?
        </Link>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="group mt-2 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
        {!isSubmitting && (
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.5}
          />
        )}
      </button>

      {/* Link to Signup (preserves checkout return destination) */}
      <p className="pt-2 text-center font-sans text-[13px] text-charcoal/72">
        New to AUREVA?{' '}
        <Link
          to="/signup"
          state={location.state}
          className="font-medium text-deep-walnut underline-offset-4 hover:underline"
        >
          Create an Account
        </Link>
      </p>
    </form>
  )
}
