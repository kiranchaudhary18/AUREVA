import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { extractApiError } from '../../services/api'
import { subscribeNewsletter } from '../../services/newsletterService'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function Newsletter({
  eyebrow = 'The Aureva Journal',
  title = 'A Little Inspiration, Delivered.',
  description = 'Join our community for design inspiration, new arrivals and exclusive updates.',
}) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return
    const trimmed = email.trim()

    if (!trimmed) {
      setError('Please enter your email address.')
      return
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setError('Please enter a valid email address.')
      return
    }

    setError('')
    setIsSubmitting(true)
    try {
      const res = await subscribeNewsletter(trimmed)
      setSuccessMessage(res?.message || 'Thank you for subscribing to Aureva.')
      setEmail('')
    } catch (err) {
      setError(extractApiError(err, 'Unable to subscribe right now. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <AnimatedSection className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
            {eyebrow}
          </p>
          <h2 className="mt-4 font-serif text-[2.35rem] font-normal leading-[1.1] text-charcoal sm:text-[3rem]">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-lg font-sans text-[14.5px] leading-relaxed text-charcoal/74 sm:text-[15px]">
            {description}
          </p>

          {successMessage ? (
            <div className="mx-auto mt-10 inline-flex items-center gap-3 border border-walnut/40 bg-beige/45 px-7 py-4 text-deep-walnut">
              <Check className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              <span className="font-serif text-lg italic">{successMessage}</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="mx-auto mt-10 max-w-lg"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                <input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Enter your email address"
                  aria-label="Email address"
                  aria-invalid={Boolean(error)}
                  className="h-12 flex-1 border border-charcoal/25 bg-white px-5 font-sans text-[13.5px] text-charcoal placeholder:text-charcoal/45 transition-colors focus:border-deep-walnut focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-7 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:opacity-70"
                >
                  <span>{isSubmitting ? 'Subscribing...' : 'Subscribe'}</span>
                  {!isSubmitting && (
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={1.5}
                    />
                  )}
                </button>
              </div>
              {error && (
                <p
                  role="alert"
                  className="mt-3 text-left font-sans text-[12px] text-deep-walnut"
                >
                  {error}
                </p>
              )}
              <p className="mt-4 font-sans text-[11.5px] tracking-[0.03em] text-charcoal/52">
                No spam, only thoughtful notes. Unsubscribe anytime.
              </p>
            </form>
          )}
        </AnimatedSection>
      </Container>
    </section>
  )
}
