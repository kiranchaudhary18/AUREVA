import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import resetImage from '../assets/images/cat-decor.jpg'
import { AuthLayout } from '../components/auth/AuthLayout'
import { PasswordInput } from '../components/auth/PasswordInput'
import { InlineLoader } from '../components/common/InlineLoader'
import { useAuth } from '../hooks/useAuth'
import { validateResetPasswordForm } from '../utils/authValidation'

export function ResetPassword() {
  const { resetPassword } = useAuth()
  const [searchParams] = useSearchParams()
  const [token, setToken] = useState(searchParams.get('token') || '')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [bannerError, setBannerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [doneMessage, setDoneMessage] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const validationErrors = validateResetPasswordForm({
      newPassword,
      confirmPassword,
    })
    if (!token.trim()) {
      validationErrors.token = 'Reset token is required.'
    }
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})
    setBannerError('')
    setIsSubmitting(true)
    const result = await resetPassword({ token, newPassword, confirmPassword })
    setIsSubmitting(false)

    if (!result.ok) {
      setBannerError(result.error)
      return
    }
    setDoneMessage(result.message)
  }

  return (
    <AuthLayout
      image={resetImage}
      imageAlt="Sculptural cream and beige ceramic vases arranged on warm pale wood"
      eyebrow="Reset Password"
      heading="Set a New Password"
      subtitle="Choose a strong new password for your AUREVA account."
    >
      {doneMessage ? (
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
                  Password Updated
                </p>
                <p className="mt-2 font-sans text-[13px] leading-relaxed text-charcoal/76">
                  {doneMessage}
                </p>
              </div>
            </div>
          </div>

          <Link
            to="/login"
            className="group inline-flex h-12 w-full items-center justify-center gap-2.5 bg-charcoal px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
          >
            <span>Return to Sign In</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {bannerError && (
            <div
              role="alert"
              className="border border-deep-walnut/45 bg-beige/55 px-4 py-3 font-sans text-[12.5px] text-deep-walnut"
            >
              {bannerError}
            </div>
          )}

          {!searchParams.get('token') && (
            <div>
              <label
                htmlFor="reset-token"
                className="block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70"
              >
                Reset Token
              </label>
              <input
                id="reset-token"
                type="text"
                value={token}
                onChange={(e) => {
                  setToken(e.target.value)
                  if (errors.token) setErrors((p) => ({ ...p, token: '' }))
                }}
                placeholder="Paste the token from your reset link"
                className="mt-1.5 h-11 w-full border border-charcoal/20 bg-white px-3.5 font-sans text-[13.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
              />
              {errors.token && (
                <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
                  {errors.token}
                </p>
              )}
            </div>
          )}

          <PasswordInput
            id="reset-new-password"
            label="New Password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value)
              if (errors.newPassword) setErrors((p) => ({ ...p, newPassword: '' }))
            }}
            error={errors.newPassword}
            placeholder="Enter a new password"
            autoComplete="new-password"
            showStrength
          />

          <PasswordInput
            id="reset-confirm-password"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              if (errors.confirmPassword) {
                setErrors((p) => ({ ...p, confirmPassword: '' }))
              }
            }}
            error={errors.confirmPassword}
            placeholder="Re-enter your new password"
            autoComplete="new-password"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="group inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-6 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:opacity-70"
          >
            {isSubmitting ? (
              <InlineLoader label="Updating..." className="text-cream" />
            ) : (
              <>
                <span>Reset Password</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </>
            )}
          </button>

          <p className="pt-2 text-center font-sans text-[13px] text-charcoal/72">
            Remembered your password?{' '}
            <Link
              to="/login"
              className="font-medium text-deep-walnut underline-offset-4 hover:underline"
            >
              Sign In
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
