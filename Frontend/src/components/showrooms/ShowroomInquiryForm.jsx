import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { SHOWROOM_LOCATIONS } from '../../data/showrooms'
import { useStore } from '../../hooks/useStore'
import { normalizeIndianPhone } from '../../utils/addressValidation'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const INDIAN_PHONE_REGEX = /^[6-9][0-9]{9}$/
const STORAGE_KEY = 'aureva_showroom_inquiries'

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  preferredCity: '',
  preferredDate: '',
  message: '',
}

function saveInquiry(record) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const prev = raw ? JSON.parse(raw) : []
    const list = Array.isArray(prev) ? prev : []
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...list]))
  } catch {
    // Ignore storage errors
  }
}

export function ShowroomInquiryForm() {
  const { showToast } = useStore()
  const hasLocations = SHOWROOM_LOCATIONS.length > 0

  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedRecord, setSubmittedRecord] = useState(null)

  const handleField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
    if (submittedRecord) setSubmittedRecord(null)
  }

  const validate = () => {
    const next = {}

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.'
    }

    if (!form.email.trim()) {
      next.email = 'Please enter your email address.'
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.'
    }

    if (form.phone.trim()) {
      const normalized = normalizeIndianPhone(form.phone)
      if (!INDIAN_PHONE_REGEX.test(normalized)) {
        next.phone = 'Enter a valid 10-digit Indian mobile number, or leave blank.'
      }
    }

    if (!form.preferredCity.trim()) {
      next.preferredCity = 'Please enter your preferred city.'
    }

    if (form.preferredDate) {
      const selected = new Date(form.preferredDate)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (Number.isNaN(selected.getTime()) || selected < today) {
        next.preferredDate = 'Please select a valid upcoming date.'
      }
    }

    return next
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})
    setIsSubmitting(true)

    window.setTimeout(() => {
      const record = {
        id: `SR-${Date.now().toString().slice(-6)}`,
        ...form,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        preferredCity: form.preferredCity.trim(),
        message: form.message.trim(),
        type: hasLocations ? 'visit-inquiry' : 'opening-notification',
        submittedAt: new Date().toISOString(),
        isDemoRequest: true,
      }

      saveInquiry(record)
      setIsSubmitting(false)
      setSubmittedRecord(record)
      setForm(EMPTY_FORM)
      showToast('Interest request saved locally')
    }, 550)
  }

  const inputClass = (field) =>
    `mt-1.5 h-11 w-full border bg-white px-3.5 font-sans text-[13.5px] text-charcoal placeholder:text-charcoal/40 transition-colors focus:border-deep-walnut focus:outline-none ${
      errors[field] ? 'border-deep-walnut' : 'border-charcoal/20'
    }`

  const labelClass =
    'block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70'

  return (
    <section
      id="showroom-inquiry"
      className="scroll-mt-20 bg-cream py-20 sm:py-24 lg:py-32"
    >
      <Container>
        <AnimatedSection className="mx-auto max-w-3xl border border-charcoal/12 bg-beige/25 p-7 sm:p-11 lg:p-14">
          <div className="text-center">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
              {hasLocations ? 'Plan Your Visit' : 'Showroom Updates'}
            </p>
            <h2 className="mt-3 font-serif text-[2.25rem] font-normal leading-tight text-charcoal sm:text-[2.85rem]">
              Let&apos;s Help You Plan Your Experience.
            </h2>
            <p className="mx-auto mt-3 max-w-xl font-sans text-[14.5px] leading-relaxed text-charcoal/74">
              Interested in exploring AUREVA in person? Leave your details and
              we&apos;ll be ready to share future showroom updates or respond to
              your inquiry.
            </p>
            {!hasLocations && (
              <p className="mx-auto mt-4 inline-flex border border-walnut/35 bg-cream px-4 py-1.5 font-sans text-[11px] uppercase tracking-[0.14em] text-deep-walnut">
                Interest &amp; Notification Request &mdash; Not a Confirmed Booking
              </p>
            )}
          </div>

          <AnimatePresence initial={false}>
            {submittedRecord && (
              <motion.div
                role="status"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-8 flex items-start gap-3 border border-walnut/45 bg-cream p-5"
              >
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-deep-walnut"
                  strokeWidth={1.45}
                />
                <div>
                  <p className="font-serif text-xl text-charcoal">
                    Interest Recorded (Demo Preview)
                  </p>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-charcoal/76">
                    Thank you,{' '}
                    <span className="font-medium text-charcoal">
                      {submittedRecord.fullName}
                    </span>
                    . Your notification request ({submittedRecord.id}) for{' '}
                    <span className="font-medium text-charcoal">
                      {submittedRecord.preferredCity}
                    </span>{' '}
                    has been saved locally in your browser. No email has been
                    sent and no physical visit appointment is booked.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} noValidate className="mt-9 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="sr-fullName" className={labelClass}>
                  Full Name *
                </label>
                <input
                  id="sr-fullName"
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

              <div>
                <label htmlFor="sr-email" className={labelClass}>
                  Email Address *
                </label>
                <input
                  id="sr-email"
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
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="sr-phone" className={labelClass}>
                  Mobile Number{' '}
                  <span className="font-normal normal-case text-charcoal/45">
                    (Optional)
                  </span>
                </label>
                <input
                  id="sr-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={handleField('phone')}
                  placeholder="10-digit mobile number"
                  aria-invalid={Boolean(errors.phone)}
                  className={inputClass('phone')}
                />
                {errors.phone && (
                  <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="sr-preferredCity" className={labelClass}>
                  Preferred City *
                </label>
                <input
                  id="sr-preferredCity"
                  type="text"
                  value={form.preferredCity}
                  onChange={handleField('preferredCity')}
                  placeholder="e.g. Mumbai, Bengaluru, Delhi"
                  aria-invalid={Boolean(errors.preferredCity)}
                  className={inputClass('preferredCity')}
                />
                {errors.preferredCity && (
                  <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
                    {errors.preferredCity}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="sr-preferredDate" className={labelClass}>
                Preferred Visit Date{' '}
                <span className="font-normal normal-case text-charcoal/45">
                  (Optional)
                </span>
              </label>
              <input
                id="sr-preferredDate"
                type="date"
                value={form.preferredDate}
                onChange={handleField('preferredDate')}
                aria-invalid={Boolean(errors.preferredDate)}
                className={inputClass('preferredDate')}
              />
              {errors.preferredDate && (
                <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
                  {errors.preferredDate}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="sr-message" className={labelClass}>
                Message{' '}
                <span className="font-normal normal-case text-charcoal/45">
                  (Optional)
                </span>
              </label>
              <textarea
                id="sr-message"
                rows={4}
                value={form.message}
                onChange={handleField('message')}
                placeholder="Share any pieces, rooms, or questions you're interested in..."
                className="mt-1.5 w-full border border-charcoal/20 bg-white p-3.5 font-sans text-[13.5px] text-charcoal placeholder:text-charcoal/40 transition-colors focus:border-deep-walnut focus:outline-none"
              />
            </div>

            <div className="flex flex-col items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="group inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-8 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <span>
                  {isSubmitting
                    ? 'Saving Request...'
                    : hasLocations
                      ? 'Submit Visit Inquiry'
                      : 'Request Future Updates'}
                </span>
                {!isSubmitting && (
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.5}
                  />
                )}
              </button>

              <p className="text-center font-sans text-[11px] text-charcoal/55">
                Demo preview: stored locally in your browser. No email is sent.
              </p>
            </div>
          </form>
        </AnimatedSection>
      </Container>
    </section>
  )
}
