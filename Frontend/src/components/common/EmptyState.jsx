import { Link } from 'react-router-dom'

export function EmptyState({
  eyebrow = 'Nothing Found',
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  icon: Icon,
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-charcoal/12 bg-beige/25 px-6 py-16 text-center sm:px-10">
      {Icon && (
        <div className="flex h-14 w-14 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
          <Icon className="h-6 w-6" strokeWidth={1.3} />
        </div>
      )}
      <p className="mt-5 font-sans text-[10.5px] font-medium uppercase tracking-[0.26em] text-walnut">
        {eyebrow}
      </p>
      <h3 className="mt-2.5 font-serif text-2xl font-normal text-charcoal sm:text-3xl">
        {title}
      </h3>
      {description && (
        <p className="mt-3 max-w-md font-sans text-[14px] leading-relaxed text-charcoal/70">
          {description}
        </p>
      )}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-7 inline-flex items-center justify-center bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionTo && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-7 inline-flex cursor-pointer items-center justify-center bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
