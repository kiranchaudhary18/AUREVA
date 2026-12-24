export function PageLoader({ label = 'Loading AUREVA...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[55vh] w-full flex-col items-center justify-center bg-cream px-6 py-20 text-center"
    >
      <div className="h-9 w-9 animate-spin rounded-full border border-charcoal/15 border-t-deep-walnut" />
      <p className="mt-5 font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
        {label}
      </p>
    </div>
  )
}
