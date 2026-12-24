import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'

export function ReturnExchangeCTA() {
  return (
    <section className="border-t border-charcoal/10 bg-beige py-20 sm:py-24">
      <Container>
        <AnimatedSection className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-deep-walnut">
            Client Support
          </p>

          <h2 className="mt-3 font-serif text-[2.2rem] font-normal leading-[1.12] text-charcoal sm:text-[2.85rem] lg:text-[3.2rem]">
            We&apos;re Here to Help.
          </h2>

          <p className="mx-auto mt-5 max-w-lg font-sans text-[14.5px] leading-[1.82] text-charcoal/78 sm:text-[15.5px]">
            Have a question about your order or need assistance with a return or
            exchange? Our team is here to guide you.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/contact"
                className="group inline-flex min-w-[210px] items-center justify-center gap-3 border border-charcoal bg-charcoal px-8 py-4 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:border-deep-walnut hover:bg-deep-walnut"
              >
                <span>Contact Support</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/shop"
                className="group inline-flex min-w-[210px] items-center justify-center gap-3 border border-charcoal/45 bg-transparent px-8 py-4 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:border-charcoal hover:bg-cream/60"
              >
                <span>Continue Shopping</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </motion.div>
          </div>
        </AnimatedSection>
      </Container>
    </section>
  )
}
