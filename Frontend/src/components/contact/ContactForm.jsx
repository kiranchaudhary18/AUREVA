import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { INQUIRY_TYPES } from '../../data/contactInfo'
import { useStore } from '../../hooks/useStore'
import { extractApiError } from '../../services/api'
import { submitContactInquiry } from '../../services/contactService'
import { normalizeIndianPhone } from '../../utils/addressValidation'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const INDIAN_PHONE_REGEX = /^[6-9][0-9]{9}$/
const SUBMISSIONS_KEY = 'aureva_contact_submissions'

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  subject: '',
  inquiryType: INQUIRY_TYPES[0],
  message: '',
}

export function ContactForm() {
  const { showToast } = useStore()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedEntry, setSubmittedEntry] = useState(null)

  const handleField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
    if (submittedEntry) setSubmittedEntry(null)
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

    if (!form.subject.trim() || form.subject.trim().length < 3) {
      next.subject = 'Please enter a short subject.'
    }

    if (!form.inquiryType) {
      next.inquiryType = 'Please choose an inquiry type.'
    }

    if (!form.message.trim() || form.message.trim().length < 20) {
      next.message = 'Please enter a message of at least 20 characters.'
    }

    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})
    setIsSubmitting(true)

    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        inquiryType: form.inquiryType,
        message: form.message.trim(),
      }
      const res = await submitContactInquiry(payload)
      const record = {
        id: res?.data?.status ? 'RECEIVED' : `MSG-${Date.now().toString().slice(-6)}`,
        ...payload,
        submittedAt: res?.data?.submittedAt || new Date().toISOString(),
        isDemoSubmission: false,
      }
      setSubmittedEntry(record)
      setForm(EMPTY_FORM)
      showToast('Thank you — your message has been sent')
    } catch (err) {
      const message = extractApiError(err, 'Unable to send your message. Please try again.')
      setErrors({ message })
      showToast(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClass = (field) =>
    `mt-1.5 h-11 w-full border bg-white px-3.5 font-sans text-[13.5px] text-charcoal placeholder:text-charcoal/40 transition-colors focus:border-deep-walnut focus:outline-none ${
      errors[field] ? 'border-deep-walnut' : 'border-charcoal/20'
    }`

  const labelClass =
    'block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70'

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="border border-charcoal/12 bg-beige/20 p-6 sm:p-9 lg:p-11"
    >
      <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
        Get In Touch
      </p>
      <h2 className="mt-2 font-serif text-[2.1rem] font-normal leading-tight text-charcoal sm:text-[2.6rem]">
        How Can We Help You?
      </h2>
      <p className="mt-2.5 max-w-lg font-sans text-[14px] leading-relaxed text-charcoal/72">
        Send us a message and our team will be happy to assist.
      </p>

      <AnimatePresence initial={false}>
        {submittedEntry && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 flex items-start gap-3 border border-walnut/45 bg-cream p-5"
          >
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-deep-walnut"
              strokeWidth={1.45}
            />
            <div>
              <p className="font-serif text-xl text-charcoal">
                Message Sent Successfully
              </p>
              <p className="mt-1 font-sans text-[13px] leading-relaxed text-charcoal/76">
                Thank you,{' '}
                <span className="font-medium text-charcoal">
                  {submittedEntry.fullName}
                </span>
                . Your inquiry has been received by the AUREVA team, and we will
                reply to{' '}
                <span className="font-medium text-charcoal">
                  {submittedEntry.email}
                </span>{' '}
                shortly.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-fullName" className={labelClass}>
              Full Name *
            </label>
            <input
              id="contact-fullName"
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
            <label htmlFor="contact-email" className={labelClass}>
              Email Address *
            </label>
            <input
              id="contact-email"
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
            <label htmlFor="contact-phone" className={labelClass}>
              Phone Number{' '}
              <span className="font-normal normal-case text-charcoal/45">
                (Optional)
              </span>
            </label>
            <input
              id="contact-phone"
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
            <label htmlFor="contact-inquiryType" className={labelClass}>
              Inquiry Type *
            </label>
            <select
              id="contact-inquiryType"
              value={form.inquiryType}
              onChange={handleField('inquiryType')}
              aria-invalid={Boolean(errors.inquiryType)}
              className={`${inputClass('inquiryType')} cursor-pointer`}
            >
              {INQUIRY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.inquiryType && (
              <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
                {errors.inquiryType}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="contact-subject" className={labelClass}>
            Subject *
          </label>
          <input
            id="contact-subject"
            type="text"
            value={form.subject}
            onChange={handleField('subject')}
            placeholder="Brief topic of your message"
            aria-invalid={Boolean(errors.subject)}
            className={inputClass('subject')}
          />
          {errors.subject && (
            <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
              {errors.subject}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-message" className={labelClass}>
            Message *
          </label>
          <textarea
            id="contact-message"
            rows={5}
            value={form.message}
            onChange={handleField('message')}
            placeholder="Tell us how we can assist you..."
            aria-invalid={Boolean(errors.message)}
            className={`mt-1.5 w-full border bg-white p-3.5 font-sans text-[13.5px] text-charcoal placeholder:text-charcoal/40 transition-colors focus:border-deep-walnut focus:outline-none ${
              errors.message ? 'border-deep-walnut' : 'border-charcoal/20'
            }`}
          />
          {errors.message && (
            <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
              {errors.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={isSubmitting}
            className="group inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 bg-charcoal px-8 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
            {!isSubmitting && (
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            )}
          </button>

          <p className="font-sans text-[11px] text-charcoal/55">
            Our team typically responds within 1&ndash;2 business days.
          </p>
        </div>
      </form>
    </motion.div>
  )
}
