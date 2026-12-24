import { Link } from 'react-router-dom'
import { BRAND } from '../../data/navigation'

export function BrandLogo({ showSubtitle = false, className = '', size = 'md' }) {
  const titleSize =
    size === 'lg'
      ? 'text-[1.75rem] sm:text-[2rem] tracking-[0.28em]'
      : 'text-[1.35rem] sm:text-[1.5rem] tracking-[0.26em]'

  return (
    <Link
      to="/"
      aria-label={`${BRAND.name} — ${BRAND.subtitle}`}
      className={`inline-flex flex-col items-start leading-none select-none group ${className}`}
    >
      <span
        className={`font-serif font-medium uppercase text-charcoal transition-colors duration-300 group-hover:text-deep-walnut ${titleSize}`}
      >
        {BRAND.name}
      </span>
      {showSubtitle && (
        <span className="mt-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.28em] text-deep-walnut/85">
          {BRAND.subtitle}
        </span>
      )}
    </Link>
  )
}
