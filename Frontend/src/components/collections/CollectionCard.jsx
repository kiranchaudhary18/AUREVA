import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function CollectionCard({ collection, index = 0 }) {
  const isReversed = index % 2 === 1

  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.72, ease: EDITORIAL_EASE }}
      className="grid grid-cols-1 items-center gap-8 border-b border-charcoal/12 py-14 last:border-b-0 lg:grid-cols-12 lg:gap-14 lg:py-20"
    >
      {/* Image Side */}
      <div
        className={`lg:col-span-7 ${
          isReversed ? 'lg:order-2' : 'lg:order-1'
        }`}
      >
        <Link
          to={`/collections/${collection.slug}`}
          className={`group block w-full overflow-hidden bg-beige ${
            collection.aspect || 'aspect-[4/3]'
          }`}
        >
          <img
            src={collection.coverImage}
            alt={collection.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        </Link>
      </div>

      {/* Text Side */}
      <div
        className={`lg:col-span-5 ${
          isReversed ? 'lg:order-1 lg:pr-8' : 'lg:order-2 lg:pl-8'
        }`}
      >
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
          Collection {collection.number}
        </p>

        <h3 className="mt-4 font-serif text-[2.3rem] font-normal leading-[1.1] text-charcoal sm:text-[2.9rem]">
          <Link
            to={`/collections/${collection.slug}`}
            className="transition-colors hover:text-deep-walnut"
          >
            {collection.name}
          </Link>
        </h3>

        <p className="mt-4 max-w-md font-sans text-[15px] leading-[1.8] text-charcoal/76">
          {collection.description}
        </p>

        {/* Subtle Curated Pieces Tag Line */}
        {collection.categories?.length > 0 && (
          <p className="mt-6 border-t border-charcoal/10 pt-5 font-sans text-[11px] uppercase tracking-[0.2em] text-charcoal/58">
            {collection.categories.join('  ·  ')}
          </p>
        )}

        <div className="mt-8">
          <Link
            to={`/collections/${collection.slug}`}
            className="group inline-flex items-center gap-3 border border-charcoal/25 px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors duration-300 hover:border-charcoal hover:bg-charcoal hover:text-cream"
          >
            <span>Explore Collection</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}
