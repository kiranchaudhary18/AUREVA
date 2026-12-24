import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { AnimatedSection } from './AnimatedSection'

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  actionLabel,
  actionTo,
  className = '',
}) {
  const isCentered = align === 'center'

  return (
    <AnimatedSection
      className={`flex flex-col gap-5 ${
        isCentered
          ? 'mx-auto max-w-2xl items-center text-center'
          : 'sm:flex-row sm:items-end sm:justify-between'
      } ${className}`}
    >
      <div className={isCentered ? 'text-center' : 'max-w-xl'}>
        {eyebrow && (
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-3 font-serif text-[2.15rem] font-normal leading-[1.12] tracking-[-0.01em] text-charcoal sm:text-[2.65rem] lg:text-[3.1rem]">
          {title}
        </h2>
        {description && (
          <p className="mt-4 font-sans text-[14.5px] leading-relaxed text-charcoal/72 sm:text-[15px]">
            {description}
          </p>
        )}
      </div>

      {actionLabel && actionTo && !isCentered && (
        <Link
          to={actionTo}
          className="group link-editorial shrink-0 gap-2.5 self-start pb-1 font-sans text-[11.5px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:text-deep-walnut sm:self-end"
        >
          <span>{actionLabel}</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.5}
          />
        </Link>
      )}
    </AnimatedSection>
  )
}
