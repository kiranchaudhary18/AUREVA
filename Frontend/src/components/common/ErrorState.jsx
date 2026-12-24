import { RotateCcw } from 'lucide-react'

export function ErrorState({
  title = 'Unable to Load Content',
  message = 'We ran into a temporary issue connecting to AUREVA. Please try again.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center border border-deep-walnut/25 bg-beige/30 px-6 py-14 text-center sm:px-10"
    >
      <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.26em] text-deep-walnut">
        Connection Notice
      </p>
      <h3 className="mt-2 font-serif text-2xl font-normal text-charcoal">
        {title}
      </h3>
      <p className="mt-2.5 max-w-md font-sans text-[13.5px] leading-relaxed text-charcoal/72">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-charcoal bg-cream px-6 py-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:bg-charcoal hover:text-cream"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Try Again</span>
        </button>
      )}
    </div>
  )
}
