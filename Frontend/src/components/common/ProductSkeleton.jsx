export function ProductSkeleton({ count = 4 }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading products"
      className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse">
          <div className="aspect-[4/5] w-full bg-beige/65" />
          <div className="mt-4 h-3 w-20 bg-beige/80" />
          <div className="mt-2.5 h-5 w-3/4 bg-beige/70" />
          <div className="mt-2 h-4 w-24 bg-beige/60" />
        </div>
      ))}
    </div>
  )
}
