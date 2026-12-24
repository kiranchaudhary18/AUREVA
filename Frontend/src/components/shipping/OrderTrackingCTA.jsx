import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, PackageCheck } from 'lucide-react'
import { AnimatedSection } from '../common/AnimatedSection'
import { Container } from '../common/Container'

export function OrderTrackingCTA() {
  return (
    <section className="border-t border-charcoal/10 bg-charcoal py-20 text-cream sm:py-24">
      <Container>
        <AnimatedSection className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center border border-beige/30 text-beige">
            <PackageCheck className="h-5 w-5" strokeWidth={1.4} />
          </span>

          <p className="mt-6 font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-beige">
            Order Updates
          </p>

          <h2 className="mt-3 font-serif text-[2.2rem] font-normal leading-[1.12] text-cream sm:text-[2.8rem] lg:text-[3.2rem]">
            Keep an Eye on Your Order.
          </h2>

          <p className="mt-5 max-w-xl font-sans text-[14.5px] leading-[1.82] text-cream/78 sm:text-[15px]">
            Once order tracking is available, customers will be able to follow
            their order updates from their AUREVA account. Live courier tracking
            is not currently active, though your saved orders remain visible
            under My Orders.
          </p>

          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} className="mt-9">
            <Link
              to="/account?tab=orders"
              className="group inline-flex items-center gap-3 border border-cream/75 bg-cream px-8 py-4 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:bg-beige"
            >
              <span>View My Orders</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
          </motion.div>
        </AnimatedSection>
      </Container>
    </section>
  )
}
