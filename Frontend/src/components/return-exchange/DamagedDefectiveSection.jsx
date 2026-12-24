import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, AlertCircle } from 'lucide-react'
import { DAMAGED_GUIDANCE_STEPS } from '../../data/returnExchangeInfo'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'

export function DamagedDefectiveSection() {
  return (
    <section className="bg-charcoal py-20 text-cream sm:py-24 lg:py-28">
      <Container>
        <div className="mx-auto max-w-5xl">
          <AnimatedSection className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2.5 text-beige">
                <AlertCircle className="h-4 w-4" strokeWidth={1.5} />
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em]">
                  Damaged or Defective Products
                </p>
              </div>
              <h2 className="mt-4 font-serif text-[2.2rem] font-normal leading-[1.12] tracking-[-0.01em] text-cream sm:text-[2.75rem] lg:text-[3.15rem]">
                Something Not Quite Right?
              </h2>
              <p className="mt-4 font-sans text-[15px] leading-[1.82] text-cream/80">
                If your furniture arrives damaged, defective or different from
                what you ordered, please contact our support team so we can
                review the issue.
              </p>
            </div>

            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} className="shrink-0">
              <Link
                to="/contact"
                className="group inline-flex items-center gap-3 border border-cream/80 bg-cream px-8 py-4 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:border-beige hover:bg-beige"
              >
                <span>Get in Touch</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </motion.div>
          </AnimatedSection>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
            {DAMAGED_GUIDANCE_STEPS.map((item, index) => (
              <AnimatedSection key={item.id} delay={index * 0.07} className="h-full">
                <article className="flex h-full flex-col border border-cream/15 bg-cream/[0.03] p-7 transition-colors duration-300 hover:border-beige/40">
                  <span className="font-serif text-[1.15rem] tracking-[0.08em] text-beige">
                    {item.number}
                  </span>
                  <h3 className="mt-4 font-serif text-[1.45rem] font-normal leading-snug text-cream">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 font-sans text-[13.5px] leading-[1.78] text-cream/74">
                    {item.description}
                  </p>
                </article>
              </AnimatedSection>
            ))}
          </div>

          <p className="mt-10 border-t border-cream/12 pt-6 font-sans text-[12.5px] leading-relaxed text-cream/62">
            Note: No fixed reporting deadline, compensation amount, or guaranteed
            replacement policy is published at this stage. Our team will review
            each report individually and guide you on applicable next steps.
          </p>
        </div>
      </Container>
    </section>
  )
}
