import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Star } from 'lucide-react'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function ProductReviews({
  productName,
  reviews,
  onAddReview,
  averageRating,
  totalReviews,
}) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [author, setAuthor] = useState('')
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const breakdown = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    reviews.forEach((rev) => {
      const key = Math.min(5, Math.max(1, Math.round(rev.rating)))
      counts[key] += 1
    })
    return [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: counts[stars],
      percent: reviews.length > 0 ? Math.round((counts[stars] / reviews.length) * 100) : 0,
    }))
  }, [reviews])

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!author.trim()) nextErrors.author = 'Please enter your name.'
    if (!title.trim()) nextErrors.title = 'Please enter a short headline.'
    if (body.trim().length < 15) {
      nextErrors.body = 'Please share at least 15 characters about your experience.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onAddReview({
      id: `rev-user-${Date.now()}`,
      author: author.trim(),
      rating,
      title: title.trim(),
      body: body.trim(),
      date: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: '2-digit',
        year: 'numeric',
      }),
      verified: true,
    })

    setAuthor('')
    setRating(5)
    setTitle('')
    setBody('')
    setErrors({})
    setSubmitted(true)
    setIsFormOpen(false)
  }

  return (
    <section
      id="reviews"
      className="scroll-mt-24 border-t border-charcoal/12 bg-cream py-20 sm:py-24"
    >
      <Container>
        <div className="mx-auto max-w-5xl">
          <AnimatedSection className="grid grid-cols-1 gap-10 border-b border-charcoal/12 pb-12 md:grid-cols-12 md:items-center">
            {/* Average Summary */}
            <div className="md:col-span-4">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
                Client Reviews
              </p>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-serif text-6xl font-normal leading-none text-charcoal">
                  {averageRating.toFixed(1)}
                </span>
                <div>
                  <div
                    className="flex items-center gap-0.5 text-walnut"
                    aria-label={`${averageRating.toFixed(1)} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4"
                        strokeWidth={1.3}
                        fill={
                          i < Math.round(averageRating) ? 'currentColor' : 'none'
                        }
                      />
                    ))}
                  </div>
                  <p className="mt-1 font-sans text-[12px] text-charcoal/62">
                    Based on {totalReviews}{' '}
                    {totalReviews === 1 ? 'review' : 'reviews'}
                  </p>
                </div>
              </div>
            </div>

            {/* Rating Breakdown Bars */}
            <div className="space-y-2.5 md:col-span-5">
              {breakdown.map((row) => (
                <div key={row.stars} className="flex items-center gap-3">
                  <span className="w-12 font-sans text-[11.5px] text-charcoal/72">
                    {row.stars} Star
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden bg-beige">
                    <div
                      className="h-full bg-deep-walnut transition-all duration-500"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                  <span className="w-9 text-right font-sans text-[11.5px] text-charcoal/55">
                    {row.percent}%
                  </span>
                </div>
              ))}
            </div>

            {/* Write a Review Trigger */}
            <div className="md:col-span-3 md:text-right">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false)
                  setIsFormOpen((prev) => !prev)
                }}
                className="inline-flex cursor-pointer items-center justify-center border border-charcoal px-6 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors duration-300 hover:bg-charcoal hover:text-cream"
              >
                {isFormOpen ? 'Cancel' : 'Write a Review'}
              </button>
            </div>
          </AnimatedSection>

          {/* Submitted Confirmation */}
          {submitted && (
            <div className="mt-8 border border-walnut/35 bg-beige/40 px-6 py-4 font-serif text-lg italic text-deep-walnut">
              Thank you for sharing your review of the {productName}.
            </div>
          )}

          {/* Review Form */}
          <AnimatePresence initial={false}>
            {isFormOpen && (
              <motion.form
                onSubmit={handleSubmit}
                noValidate
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                className="overflow-hidden border-b border-charcoal/12"
              >
                <div className="space-y-5 py-9">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="review-author"
                        className="block font-sans text-[10.5px] uppercase tracking-[0.2em] text-charcoal/65"
                      >
                        Your Name
                      </label>
                      <input
                        id="review-author"
                        type="text"
                        value={author}
                        onChange={(e) => {
                          setAuthor(e.target.value)
                          if (errors.author) setErrors((p) => ({ ...p, author: '' }))
                        }}
                        placeholder="e.g. Ananya Mehta"
                        className="mt-2 h-11 w-full border border-charcoal/22 bg-white px-4 font-sans text-[13.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
                      />
                      {errors.author && (
                        <p className="mt-1.5 font-sans text-[12px] text-deep-walnut">
                          {errors.author}
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-charcoal/65">
                        Your Rating
                      </p>
                      <div className="mt-2 flex h-11 items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                            className="cursor-pointer p-1 text-walnut transition-transform hover:scale-110"
                          >
                            <Star
                              className="h-5 w-5"
                              strokeWidth={1.3}
                              fill={star <= rating ? 'currentColor' : 'none'}
                            />
                          </button>
                        ))}
                        <span className="ml-2 font-sans text-[12.5px] text-charcoal/65">
                          {rating} / 5
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-title"
                      className="block font-sans text-[10.5px] uppercase tracking-[0.2em] text-charcoal/65"
                    >
                      Review Headline
                    </label>
                    <input
                      id="review-title"
                      type="text"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value)
                        if (errors.title) setErrors((p) => ({ ...p, title: '' }))
                      }}
                      placeholder="Summarize your impression"
                      className="mt-2 h-11 w-full border border-charcoal/22 bg-white px-4 font-sans text-[13.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
                    />
                    {errors.title && (
                      <p className="mt-1.5 font-sans text-[12px] text-deep-walnut">
                        {errors.title}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="review-body"
                      className="block font-sans text-[10.5px] uppercase tracking-[0.2em] text-charcoal/65"
                    >
                      Your Experience
                    </label>
                    <textarea
                      id="review-body"
                      rows={4}
                      value={body}
                      onChange={(e) => {
                        setBody(e.target.value)
                        if (errors.body) setErrors((p) => ({ ...p, body: '' }))
                      }}
                      placeholder="Share details on comfort, material quality, and how it fits your space..."
                      className="mt-2 w-full border border-charcoal/22 bg-white p-4 font-sans text-[13.5px] text-charcoal focus:border-deep-walnut focus:outline-none"
                    />
                    {errors.body && (
                      <p className="mt-1.5 font-sans text-[12px] text-deep-walnut">
                        {errors.body}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="cursor-pointer bg-charcoal px-8 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
                  >
                    Submit Review
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Review Cards */}
          <div className="mt-10 divide-y divide-charcoal/10">
            {reviews.map((review, index) => (
              <motion.article
                key={review.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: Math.min(index * 0.06, 0.2),
                  ease: EDITORIAL_EASE,
                }}
                className="py-8 first:pt-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex items-center gap-0.5 text-walnut"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5"
                          strokeWidth={1.3}
                          fill={i < review.rating ? 'currentColor' : 'none'}
                        />
                      ))}
                    </div>
                    <h3 className="font-serif text-[1.35rem] font-normal text-charcoal">
                      {review.title}
                    </h3>
                  </div>

                  <span className="font-sans text-[11.5px] text-charcoal/55">
                    {review.date}
                  </span>
                </div>

                <p className="mt-3 max-w-3xl font-sans text-[14px] leading-[1.78] text-charcoal/78">
                  {review.body}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3 font-sans text-[12px]">
                  <span className="font-medium text-charcoal">
                    {review.author}
                  </span>
                  {review.verified && (
                    <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-deep-walnut">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Verified Purchase</span>
                    </span>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
