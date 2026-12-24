import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { getHotspotsForImage } from '../../data/furnitureHotspots'
import { InteractiveFurnitureImage } from '../home/InteractiveFurnitureImage'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function CategoryCard({ category, index = 0 }) {
  const imageId = `category-${category.id}`
  const hasHotspots = getHotspotsForImage(imageId).length > 0

  const labelContent = (
    <div className="flex w-full items-end justify-between p-6 sm:p-7">
      <div>
        {category.itemCount && (
          <p className="mb-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.22em] text-cream/80">
            {category.itemCount}
          </p>
        )}
        <h3 className="font-serif text-[1.65rem] font-normal leading-tight text-cream sm:text-[1.9rem]">
          {category.name}
        </h3>
      </div>

      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-cream/45 text-cream transition-all duration-300 group-hover/link:border-cream group-hover/link:bg-cream group-hover/link:text-charcoal group-hover:border-cream group-hover:bg-cream group-hover:text-charcoal">
        <ArrowUpRight
          className="h-4 w-4 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          strokeWidth={1.5}
        />
      </span>
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.72,
        delay: (index % 3) * 0.08,
        ease: EDITORIAL_EASE,
      }}
    >
      {hasHotspots ? (
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-beige">
          <InteractiveFurnitureImage
            imageId={imageId}
            image={category.image}
            alt={category.name}
            lazy
            cardMode="compact"
            scrimStyle="linear-gradient(180deg, rgba(41,37,31,0.02) 40%, rgba(41,37,31,0.62) 100%)"
          >
            <Link
              to={`/collections/${category.slug}`}
              className="group/link absolute inset-x-0 bottom-0 z-20 block focus:outline-none"
            >
              {labelContent}
            </Link>
          </InteractiveFurnitureImage>
        </div>
      ) : (
        <Link
          to={`/collections/${category.slug}`}
          className="group relative block aspect-[4/5] w-full overflow-hidden bg-beige"
        >
          <img
            src={category.image}
            alt={category.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />

          <div
            className="absolute inset-0 transition-opacity duration-500"
            style={{
              background:
                'linear-gradient(180deg, rgba(41,37,31,0.02) 40%, rgba(41,37,31,0.62) 100%)',
            }}
          />
          <div className="absolute inset-0 bg-charcoal/20 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          <div className="absolute inset-x-0 bottom-0">{labelContent}</div>
        </Link>
      )}
    </motion.div>
  )
}
