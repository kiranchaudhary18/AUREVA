import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'

export function CollectionBanner({
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaTo,
  image,
  imageAlt = '',
  variant = 'beige',
}) {
  if (variant === 'image' && image) {
    return (
      <section className="relative flex min-h-[460px] w-full items-center overflow-hidden bg-charcoal sm:min-h-[520px]">
        <img
          src={image}
          alt={imageAlt}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(41,37,31,0.52) 0%, rgba(41,37,31,0.68) 100%)',
          }}
        />
        <Container className="relative z-10 py-20 text-center">
          <AnimatedSection className="mx-auto max-w-2xl">
            {eyebrow && (
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-beige">
                {eyebrow}
              </p>
            )}
            <h2 className="mt-4 font-serif text-[2.6rem] font-normal leading-[1.08] text-cream sm:text-[3.5rem]">
              {title}
            </h2>
            <p className="mx-auto mt-5 max-w-lg font-sans text-[15px] leading-relaxed text-cream/86">
              {description}
            </p>
            <div className="mt-9">
              <Link
                to={ctaTo}
                className="group inline-flex items-center gap-3 bg-cream px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:bg-beige"
              >
                <span>{ctaLabel}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </AnimatedSection>
        </Container>
      </section>
    )
  }

  return (
    <section className="border-y border-charcoal/12 bg-beige py-24 sm:py-28 lg:py-32">
      <Container>
        <AnimatedSection className="mx-auto max-w-2xl text-center">
          {eyebrow && (
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-deep-walnut">
              {eyebrow}
            </p>
          )}
          <h2 className="mt-4 font-serif text-[2.5rem] font-normal leading-[1.08] text-charcoal sm:text-[3.4rem]">
            {title}
          </h2>
          <p className="mx-auto mt-5 max-w-lg font-sans text-[15px] leading-[1.82] text-charcoal/78">
            {description}
          </p>
          <div className="mt-9">
            <Link
              to={ctaTo}
              className="group inline-flex items-center gap-3 bg-charcoal px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
            >
              <span>{ctaLabel}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
          </div>
        </AnimatedSection>
      </Container>
    </section>
  )
}
