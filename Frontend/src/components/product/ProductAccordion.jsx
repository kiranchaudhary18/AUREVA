import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus } from 'lucide-react'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function ProductAccordion({
  product,
  selectedColor,
  selectedMaterial,
  selectedSize,
}) {
  const [openKey, setOpenKey] = useState('description')

  const displayedDimensions = selectedSize?.dimensions || product.dimensions

  const items = [
    {
      key: 'description',
      title: 'Description',
      content: (
        <p className="max-w-3xl font-sans text-[14.5px] leading-[1.85] text-charcoal/78">
          {product.longDescription}
        </p>
      ),
    },
    {
      key: 'specifications',
      title: 'Specifications',
      content: (
        <dl className="grid max-w-3xl grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2">
          {[
            { label: 'Material', value: `${product.material} (${selectedMaterial?.label || product.materialType})` },
            { label: 'Dimensions', value: displayedDimensions },
            { label: 'Weight', value: product.weight },
            { label: 'Finish', value: product.finish },
            { label: 'Color', value: selectedColor },
            { label: 'Assembly', value: product.assembly },
          ].map((spec) => (
            <div
              key={spec.label}
              className="flex flex-col border-b border-charcoal/10 pb-3"
            >
              <dt className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-walnut">
                {spec.label}
              </dt>
              <dd className="mt-1 font-sans text-[13.5px] text-charcoal">
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      key: 'shipping',
      title: 'Shipping & Returns',
      content: (
        <div className="grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-deep-walnut">
              Delivery Information
            </h4>
            <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-charcoal/76">
              Dispatched within 5–7 business days via scheduled white-glove
              carriers. Estimated delivery is 7–14 business days across major
              Indian cities.
            </p>
          </div>
          <div>
            <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-deep-walnut">
              Shipping Charges &amp; Returns
            </h4>
            <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-charcoal/76">
              Complimentary shipping on orders above ₹25,000 (standard ₹1,499
              below). Returns and exchanges are accepted within 14 days of
              delivery in original condition.
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'warranty',
      title: 'Warranty',
      content: (
        <p className="max-w-3xl font-sans text-[14px] leading-[1.8] text-charcoal/78">
          Backed by our <strong>{product.warranty}</strong> covering frame
          joinery, solid timber integrity, and structural defects under normal
          residential use. Natural variations in wood grain, stone veining, and
          upholstery dye lots celebrate authentic material character.
        </p>
      ),
    },
  ]

  return (
    <section className="border-t border-charcoal/12 bg-cream py-16 sm:py-20">
      <Container>
        <div className="mx-auto max-w-5xl divide-y divide-charcoal/12 border-y border-charcoal/12">
          {items.map((item) => {
            const isOpen = openKey === item.key
            return (
              <div key={item.key}>
                <button
                  type="button"
                  onClick={() => setOpenKey(isOpen ? '' : item.key)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between py-6 text-left transition-colors hover:text-deep-walnut"
                >
                  <span className="font-serif text-[1.6rem] font-normal text-charcoal sm:text-[1.85rem]">
                    {item.title}
                  </span>
                  <span className="ml-4 inline-flex h-8 w-8 shrink-0 items-center justify-center text-charcoal/70">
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
                      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="pb-8 pt-1">{item.content}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
