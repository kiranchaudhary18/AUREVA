import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, List } from 'lucide-react'
import { TERMS_TOC } from '../../data/termsOfService'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function TermsTableOfContents({ activeId, onNavigate }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const handleLinkClick = (event, id) => {
    event.preventDefault()
    setIsMobileOpen(false)
    onNavigate(id)
  }

  return (
    <>
      {/* Mobile / Tablet collapsible TOC */}
      <div className="mb-10 border border-charcoal/14 bg-beige/32 lg:hidden">
        <button
          type="button"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          aria-expanded={isMobileOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left"
        >
          <span className="flex items-center gap-2.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal">
            <List className="h-4 w-4 text-deep-walnut" strokeWidth={1.5} />
            <span>Table of Contents</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-charcoal/70 transition-transform duration-250 ${
              isMobileOpen ? 'rotate-180' : ''
            }`}
            strokeWidth={1.5}
          />
        </button>

        <AnimatePresence initial={false}>
          {isMobileOpen && (
            <motion.nav
              aria-label="Terms of service table of contents"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
              className="overflow-hidden border-t border-charcoal/12"
            >
              <ol className="divide-y divide-charcoal/8 px-5 py-2">
                {TERMS_TOC.map((item) => {
                  const isActive = activeId === item.id
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(event) => handleLinkClick(event, item.id)}
                        className={`flex items-center gap-3 py-3 font-sans text-[13px] transition-colors ${
                          isActive
                            ? 'font-medium text-deep-walnut'
                            : 'text-charcoal/74 hover:text-charcoal'
                        }`}
                      >
                        <span className="font-serif text-[13px] text-walnut">
                          {item.number}
                        </span>
                        <span>{item.label}</span>
                      </a>
                    </li>
                  )
                })}
              </ol>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop sticky sidebar TOC */}
      <aside className="hidden lg:block">
        <div className="sticky top-28 border-l border-charcoal/14 pl-6">
          <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.26em] text-walnut">
            Contents
          </p>
          <nav
            aria-label="Terms of service table of contents"
            className="mt-5"
          >
            <ol className="space-y-1">
              {TERMS_TOC.map((item) => {
                const isActive = activeId === item.id
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(event) => handleLinkClick(event, item.id)}
                      className={`group flex items-baseline gap-3 py-1.5 font-sans text-[13px] leading-snug transition-colors ${
                        isActive
                          ? 'font-medium text-deep-walnut'
                          : 'text-charcoal/65 hover:text-charcoal'
                      }`}
                    >
                      <span
                        className={`font-serif text-[13px] transition-colors ${
                          isActive ? 'text-deep-walnut' : 'text-walnut/75'
                        }`}
                      >
                        {item.number}
                      </span>
                      <span
                        className={
                          isActive
                            ? 'underline decoration-walnut/60 underline-offset-4'
                            : ''
                        }
                      >
                        {item.label}
                      </span>
                    </a>
                  </li>
                )
              })}
            </ol>
          </nav>
        </div>
      </aside>
    </>
  )
}
