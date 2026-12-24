import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Camera,
  FileSearch,
  Mail,
  MessageSquareText,
} from 'lucide-react'
import { WARRANTY_ASSISTANCE_STEPS } from '../../data/warrantyInfo'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

const ICON_MAP = {
  file: FileSearch,
  message: MessageSquareText,
  camera: Camera,
  mail: Mail,
}

export function WarrantyAssistance() {
  return (
    <section className="bg-charcoal py-20 text-cream sm:py-24 lg:py-28">
      <Container>
        <div className="mx-auto max-w-5xl">
          <AnimatedSection className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-beige">
                Support Process
              </p>
              <h2 className="mt-3 font-serif text-[2.2rem] font-normal leading-[1.12] tracking-[-0.01em] text-cream sm:text-[2.75rem] lg:text-[3.15rem]">
                Need Warranty Assistance?
              </h2>
              <p className="mt-4 font-sans text-[15px] leading-[1.82] text-cream/80">
                Follow these simple steps when reaching out so our team can
                understand your concern and guide you on the right next steps.
              </p>
            </div>

            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} className="shrink-0">
              <Link
                to="/contact"
                className="group inline-flex items-center gap-3 border border-cream/80 bg-cream px-8 py-4 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:border-beige hover:bg-beige"
              >
                <span>Contact Support</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </motion.div>
          </AnimatedSection>

          <ol className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
            {WARRANTY_ASSISTANCE_STEPS.map((item, index) => {
              const Icon = ICON_MAP[item.iconKey] || FileSearch
              return (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.65,
                    delay: index * 0.08,
                    ease: EDITORIAL_EASE,
                  }}
                  className="flex h-full flex-col border border-cream/15 bg-cream/[0.03] p-7 transition-colors duration-300 hover:border-beige/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center border border-beige/30 text-beige">
                      <Icon className="h-4.5 w-4.5" strokeWidth={1.4} />
                    </span>
                    <span className="font-serif text-[1.1rem] tracking-[0.08em] text-beige/80">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-6 font-serif text-[1.45rem] font-normal leading-snug text-cream">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 font-sans text-[13.5px] leading-[1.78] text-cream/74">
                    {item.description}
                  </p>
                </motion.li>
              )
            })}
          </ol>

          <p className="mt-10 border-t border-cream/12 pt-6 font-sans text-[12.5px] leading-relaxed text-cream/62">
            Note: This is an informational guide only. This storefront preview
            does not submit automated warranty claims or issue approvals.
          </p>
        </div>
      </Container>
    </section>
  )
}
