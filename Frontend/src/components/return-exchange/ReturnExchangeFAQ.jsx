import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus } from 'lucide-react'
import { RETURN_EXCHANGE_FAQS } from '../../data/returnExchangeInfo'
import { Container } from '../common/Container'
import { SectionHeading } from '../common/SectionHeading'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function ReturnExchangeFAQ() {
  const [openId, setOpenId] = useState(RETURN_EXCHANGE_FAQS[0]?.id || null)

  const handleToggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id))
  }

  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="mx-auto max-w-4xl">
          <SectionHeading
            eyebrow="Questions"
            title="Frequently Asked Questions"
            description="Clear answers to common questions about returns, exchanges, damaged items, and refunds."
            align="center"
          />

          <div className="mt-12 divide-y divide-charcoal/12 border-y border-charcoal/12 lg:mt-14">
            {RETURN_EXCHANGE_FAQS.map((item) => {
              const isOpen = openId === item.id
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleToggle(item.id)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 py-6 text-left transition-colors hover:text-deep-walnut"
                  >
                    <span className="font-serif text-[1.45rem] font-normal leading-snug text-charcoal sm:text-[1.65rem]">
                      {item.question}
                    </span>
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-charcoal/70">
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
                        <p className="max-w-3xl pb-7 pt-1 font-sans text-[14.5px] leading-[1.82] text-charcoal/76">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </Container>
    </section>
  )
}
