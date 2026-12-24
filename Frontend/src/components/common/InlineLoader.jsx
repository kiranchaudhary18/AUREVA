export function InlineLoader({ label = 'Please wait...', className = '' }) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 font-sans text-[11.5px] uppercase tracking-[0.18em] text-walnut ${className}`}
    >
      <span className="h-3.5 w-3.5 animate-spin rounded-full border border-walnut/30 border-t-deep-walnut" />
      <span>{label}</span>
    </span>
  )
}
