import { motion } from 'framer-motion'
import { BRAND } from '../../data/navigation'
import { BrandLogo } from '../common/BrandLogo'
import { InteractiveFurnitureImage } from '../home/InteractiveFurnitureImage'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function AuthLayout({
  imageId,
  image,
  imageAlt = 'Minimalist luxury interior by AUREVA',
  eyebrow = 'AUREVA Client Portal',
  heading,
  subtitle,
  children,
}) {
  const imageScrim =
    'linear-gradient(180deg, rgba(41,37,31,0.42) 0%, rgba(41,37,31,0.22) 45%, rgba(41,37,31,0.72) 100%)'

  return (
    <section className="grid flex-1 grid-cols-1 bg-cream lg:min-h-[calc(100svh-118px)] lg:grid-cols-12">
      {/* Left Split: Editorial Interior Photography (interactive when imageId provided) */}
      <div className="relative hidden overflow-hidden bg-charcoal lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-14 xl:p-16">
        {imageId ? (
          <div className="absolute inset-0">
            <InteractiveFurnitureImage
              imageId={imageId}
              image={image}
              alt={imageAlt}
              cardMode="overlay"
              showHint={false}
              scrimStyle={imageScrim}
            />
          </div>
        ) : (
          <>
            <motion.img
              src={image}
              alt={imageAlt}
              initial={{ scale: 1.06, opacity: 0.85 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.15, ease: EDITORIAL_EASE }}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{ background: imageScrim }}
            />
          </>
        )}

        <div className="pointer-events-none relative z-20">
          <span className="font-serif text-[1.45rem] font-medium uppercase tracking-[0.26em] text-cream">
            {BRAND.name}
          </span>
          <p className="mt-1 font-sans text-[10px] uppercase tracking-[0.26em] text-beige">
            {BRAND.subtitle}
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.18, ease: EDITORIAL_EASE }}
          className="pointer-events-none relative z-20 max-w-md"
        >
          <p className="font-serif text-3xl font-normal italic leading-snug text-cream xl:text-[2.25rem]">
            &ldquo;{BRAND.tagline}&rdquo;
          </p>
          <p className="mt-4 font-sans text-[13.5px] leading-relaxed text-cream/82">
            Access your saved pieces, delivery details, and personal AUREVA
            curation from one quiet space.
          </p>
        </motion.div>
      </div>

      {/* Right Split: Clean Cream Form Column */}
      <div className="flex items-center justify-center px-5 py-14 sm:px-8 sm:py-20 lg:col-span-6 lg:px-14 xl:px-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="w-full max-w-[440px]"
        >
          <div className="mb-8 lg:hidden">
            <BrandLogo showSubtitle />
          </div>

          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-serif text-[2.4rem] font-normal leading-[1.08] text-charcoal sm:text-[2.85rem]">
            {heading}
          </h1>
          {subtitle && (
            <p className="mt-3 font-sans text-[14px] leading-relaxed text-charcoal/74">
              {subtitle}
            </p>
          )}

          <div className="mt-8">{children}</div>

          <p className="mt-8 border-t border-charcoal/10 pt-5 font-sans text-[11px] leading-relaxed text-charcoal/55">
            Frontend demo portal &mdash; accounts are stored locally in your
            browser using salted SHA-256 digests (never plaintext passwords) and
            are not intended for production security.
          </p>
        </motion.div>
      </div>
    </section>
  )
}
