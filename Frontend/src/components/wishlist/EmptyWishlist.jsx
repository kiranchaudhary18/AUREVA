import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Heart } from 'lucide-react'
import editorialImage from '../../assets/images/brand-intro.jpg'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function EmptyWishlist() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
      className="mx-auto max-w-4xl border border-charcoal/12 bg-beige/25 p-6 sm:p-10 lg:p-14"
    >
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12">
        {/* Editorial Visual */}
        <div className="relative md:col-span-5">
          <div className="aspect-[4/5] w-full overflow-hidden bg-beige">
            <img
              src={editorialImage}
              alt="Serene warm living interior with minimal oak console and ceramic decor"
              className="h-full w-full object-cover"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute -bottom-4 -right-4 flex h-14 w-14 items-center justify-center border border-walnut/35 bg-cream text-deep-walnut shadow-[0_10px_28px_rgba(41,37,31,0.08)]"
          >
            <Heart className="h-6 w-6" strokeWidth={1.25} />
          </div>
        </div>

        {/* Empty Copy & CTAs */}
        <div className="text-center md:col-span-7 md:text-left">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
            Saved Pieces
          </p>
          <h2 className="mt-3 font-serif text-[2.2rem] font-normal leading-[1.1] text-charcoal sm:text-[2.85rem]">
            Your Wishlist is Waiting
          </h2>
          <p className="mx-auto mt-4 max-w-md font-sans text-[14.5px] leading-[1.82] text-charcoal/74 md:mx-0">
            Your favourite furniture pieces deserve a place here. Explore our
            collections and save the designs you love.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3.5 sm:flex-row md:justify-start">
            <Link
              to="/collections"
              className="group inline-flex h-12 w-full items-center justify-center gap-2.5 bg-charcoal px-7 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors duration-300 hover:bg-deep-walnut sm:w-auto"
            >
              <span>Explore Collections</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
            <Link
              to="/shop"
              className="inline-flex h-12 w-full items-center justify-center border border-charcoal/25 bg-cream px-7 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors duration-300 hover:border-charcoal sm:w-auto"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
