import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import {
  getCollectionBySlug,
  getCollectionProducts,
} from '../../data/collections'
import { useStore } from '../../hooks/useStore'
import { formatINR } from '../../utils/formatCurrency'
import { AnimatedSection, RevealImage } from '../common/AnimatedSection'
import { Container } from '../common/Container'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function FeaturedCollection() {
  const { addToCart } = useStore()
  const collection = getCollectionBySlug('living-edit')
  const featuredPieces = getCollectionProducts(
    collection,
    collection?.featuredProductIds,
  )

  if (!collection) return null

  return (
    <section className="bg-cream py-20 sm:py-24 lg:py-32">
      <Container>
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-16">
          {/* Left: Large Asymmetrical Editorial Photography */}
          <div className="lg:col-span-7">
            <RevealImage
              src={collection.coverImage}
              alt="The Living Edit — sunlit beige sofa and walnut coffee table"
              className="aspect-[4/5] w-full bg-beige lg:aspect-[5/6]"
            />
          </div>

          {/* Right: Editorial Narrative + Stacked Curated Pieces */}
          <div className="lg:col-span-5 lg:pt-8">
            <AnimatedSection>
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
                Featured &bull; {collection.name}
              </p>

              <h2 className="mt-4 font-serif text-[2.45rem] font-normal leading-[1.08] text-charcoal sm:text-[3.1rem]">
                Where Comfort Meets Character.
              </h2>

              <p className="mt-5 font-sans text-[14.5px] leading-[1.82] text-charcoal/76">
                Thoughtfully selected furniture pieces that transform your
                living room into a space for connection, comfort and everyday
                moments.
              </p>

              <div className="mt-7">
                <Link
                  to={`/collections/${collection.slug}`}
                  className="group link-editorial gap-2.5 pb-1 font-sans text-[11.5px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors hover:text-deep-walnut"
                >
                  <span>Explore Collection</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.5}
                  />
                </Link>
              </div>
            </AnimatedSection>

            {/* Asymmetrical Stacked Product Highlights (NOT a normal grid) */}
            <div className="mt-12 divide-y divide-charcoal/12 border-y border-charcoal/12">
              {featuredPieces.map((product, idx) => (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.08,
                    ease: EDITORIAL_EASE,
                  }}
                  className="group flex items-center gap-4 py-5 sm:gap-5"
                >
                  <Link
                    to={`/product/${product.id}`}
                    className="h-24 w-24 shrink-0 overflow-hidden bg-white sm:h-28 sm:w-28"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-walnut">
                      0{idx + 1} &bull; {product.category}
                    </p>
                    <h3 className="mt-1 truncate font-serif text-[1.4rem] font-normal text-charcoal">
                      <Link
                        to={`/product/${product.id}`}
                        className="transition-colors hover:text-deep-walnut"
                      >
                        {product.name}
                      </Link>
                    </h3>
                    <p className="mt-0.5 font-sans text-[13.5px] font-medium text-charcoal/85">
                      {formatINR(product.price)}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      <Link
                        to={`/product/${product.id}`}
                        className="font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/75 transition-colors hover:text-deep-walnut"
                      >
                        View Product
                      </Link>
                      <button
                        type="button"
                        onClick={() => addToCart(product, 1)}
                        className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-deep-walnut transition-colors hover:text-charcoal"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Add to Cart</span>
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
