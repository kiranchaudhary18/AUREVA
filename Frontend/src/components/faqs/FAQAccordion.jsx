import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Minus, Plus, SearchX } from 'lucide-react'
import { FAQ_CATEGORIES } from '../../data/faqs'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const CATEGORY_LABELS = Object.fromEntries(
  FAQ_CATEGORIES.map((category) => [category.id, category.label]),
)

export function FAQAccordion({
  items,
  openId,
  onToggle,
  onClearFilters,
  showCategoryBadge = false,
}) {
  if (items.length === 0) {
    return (
      <div className="border border-charcoal/12 bg-beige/28 px-6 py-16 text-center sm:px-10">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center border border-walnut/35 text-deep-walnut">
          <SearchX className="h-5 w-5" strokeWidth={1.4} />
        </span>
        <h3 className="mt-5 font-serif text-[1.85rem] font-normal text-charcoal">
          No matching questions found.
        </h3>
        <p className="mx-auto mt-3 max-w-md font-sans text-[14.5px] leading-relaxed text-charcoal/72">
          Try a different keyword or browse all categories to find the answer
          you are looking for.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-7 inline-flex cursor-pointer items-center gap-2 border border-charcoal bg-charcoal px-7 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:border-deep-walnut hover:bg-deep-walnut"
        >
          Clear Search &amp; Filters
        </button>
      </div>
    )
  }

  return (
    <div className="divide-y divide-charcoal/12 border-b border-charcoal/12">
      {items.map((item) => {
        const isOpen = openId === item.id
        return (
          <div key={item.id} id={`faq-${item.id}`} className="scroll-mt-28">
            <button
              type="button"
              onClick={() => onToggle(item.id)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-start justify-between gap-4 py-6 text-left transition-colors hover:text-deep-walnut"
            >
              <div>
                {showCategoryBadge && (
                  <p className="mb-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-walnut">
                    {CATEGORY_LABELS[item.category]}
                  </p>
                )}
                <span className="font-serif text-[1.42rem] font-normal leading-snug text-charcoal sm:text-[1.6rem]">
                  {item.question}
                </span>
              </div>

              <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center text-charcoal/70">
                {isOpen ? (
                  <Minus className="h-4 w-4" strokeWidth={1.5} />
                ) : (
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                )}
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  className="overflow-hidden"
                >
                  <div className="max-w-3xl pb-7 pt-1">
                    <p className="font-sans text-[14.5px] leading-[1.85] text-charcoal/76">
                      {item.answer}
                    </p>
                    {item.link && (
                      <Link
                        to={item.link.to}
                        className="group link-editorial mt-4 inline-flex items-center gap-2 pb-0.5 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-deep-walnut transition-colors hover:text-charcoal"
                      >
                        <span>{item.link.label}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                          strokeWidth={1.5}
                        />
                      </Link>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
