import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'
import recoveryImage from '../assets/images/brand-intro.jpg'
import { AuthLayout } from '../components/auth/AuthLayout'
import { InlineLoader } from '../components/common/InlineLoader'
import { useAuth } from '../hooks/useAuth'
import { validateForgotEmail } from '../utils/authValidation'

export function ForgotPassword() {
  const { forgotPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedMessage, setSubmittedMessage] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return
    const validationError = validateForgotEmail(email)
    if (validationError) {
      setError(validationError)
      return
    }
    setError('')
    setIsSubmitting(true)
    const result = await forgotPassword({ email })
    setIsSubmitting(false)

    if (!result.ok) {
      setError(result.error)
      return
    }
    setSubmittedMessage(result.message)
  }

  return (
    <AuthLayout
      image={recoveryImage}
      imageAlt="Calm oak console table with minimalist books and ceramic vessel"
      eyebrow="Account Recovery"
      heading="Forgot Your Password?"
      subtitle="Enter your registered email address to receive password reset instructions."
    >
      {submittedMessage ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="border border-walnut/40 bg-beige/40 p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-deep-walnut"
                strokeWidth={1.45}
              />
              <div>
                <p className="font-serif text-xl text-charcoal">
                  Check Your Inbox
                </p>
                <p className="mt-2 font-sans text-[13px] leading-relaxed text-charcoal/76">
                  {submittedMessage}
                </p>
              </div>
            </div>
          </div>

          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center gap-2 bg-charcoal px-6 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:bg-deep-walnut"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Back to Sign In</span>
          </Link>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="forgot-email"
              className="block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70"
            >
              Email Address
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError('')
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(error)}
              className={`mt-1.5 h-11 w-full border bg-white px-3.5 font-sans text-[13.5px] text-charcoal placeholder:text-charcoal/40 transition-colors focus:border-deep-walnut focus:outline-none ${
                error ? 'border-deep-walnut' : 'border-charcoal/20'
              }`}
            />
            {error && (
              <p
                role="alert"
                className="mt-1.5 font-sans text-[11.5px] text-deep-walnut"
              >
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="group inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:opacity-70"
          >
            {isSubmitting ? (
              <InlineLoader label="Sending Request..." className="text-cream" />
            ) : (
              <>
                <span>Send Reset Link</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </>
            )}
          </button>

          <div className="pt-2 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 font-sans text-[12px] text-deep-walnut underline-offset-4 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Return to Sign In</span>
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  )
}
