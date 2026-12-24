import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ShoppingBag } from 'lucide-react'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function EmptyCart() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
      className="flex flex-col items-center justify-center border border-charcoal/12 bg-beige/30 px-6 py-24 text-center sm:py-28"
    >
      <div className="flex h-16 w-16 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut">
        <ShoppingBag className="h-7 w-7" strokeWidth={1.2} />
      </div>

      <h2 className="mt-7 max-w-md font-serif text-[2rem] font-normal leading-tight text-charcoal sm:text-[2.5rem]">
        Your space is waiting for something beautiful.
      </h2>

      <p className="mt-4 max-w-md font-sans text-[14.5px] leading-relaxed text-charcoal/72">
        Discover thoughtfully designed furniture that makes every corner feel
        special.
      </p>

      <Link
        to="/shop"
        className="group mt-9 inline-flex items-center gap-3 bg-charcoal px-8 py-3.5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
      >
        <span>Continue Shopping</span>
        <ArrowRight
          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
          strokeWidth={1.5}
        />
      </Link>
    </motion.div>
  )
}
