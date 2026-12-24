import { ChevronLeft, ChevronRight } from 'lucide-react'

const PER_PAGE_OPTIONS = [8, 12, 16]

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  perPage,
  onPerPageChange,
  totalItems,
}) {
  if (totalItems === 0) return null

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-charcoal/12 pt-8 sm:flex-row">
      {/* Per Page Control */}
      <div className="flex items-center gap-2.5">
        <label
          htmlFor="shop-per-page"
          className="font-sans text-[11px] uppercase tracking-[0.18em] text-charcoal/58"
        >
          Per page
        </label>
        <select
          id="shop-per-page"
          value={perPage}
          onChange={(event) => onPerPageChange(Number(event.target.value))}
          className="h-9 cursor-pointer border border-charcoal/20 bg-white px-2.5 font-sans text-[12px] text-charcoal focus:border-deep-walnut focus:outline-none"
        >
          {PER_PAGE_OPTIONS.map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
      </div>

      {/* Page Navigation */}
      <nav
        aria-label="Pagination"
        className="flex items-center gap-1.5"
      >
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex h-10 cursor-pointer items-center gap-1 border border-charcoal/20 px-3 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-charcoal hover:bg-beige/40 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-charcoal/20 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {pageNumbers.map((page) => {
          const isCurrent = page === currentPage
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center border font-sans text-[12.5px] transition-colors ${
                isCurrent
                  ? 'border-charcoal bg-charcoal text-cream'
                  : 'border-charcoal/15 text-charcoal/80 hover:border-charcoal hover:text-charcoal'
              }`}
            >
              {page}
            </button>
          )
        })}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex h-10 cursor-pointer items-center gap-1 border border-charcoal/20 px-3 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-charcoal hover:bg-beige/40 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-charcoal/20 disabled:hover:bg-transparent"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </nav>
    </div>
  )
}
