import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { CollectionProductList } from '../components/collections/CollectionProductList'
import { AnimatedSection } from '../components/common/AnimatedSection'
import { Container } from '../components/common/Container'
import { PageLoader } from '../components/common/PageLoader'
import { SectionHeading } from '../components/common/SectionHeading'
import {
  getCollectionBySlug,
  getCollectionProducts,
  getRelatedCollections,
} from '../data/collections'
import {
  fetchCollectionBySlug,
  fetchCollectionProducts,
} from '../services/collectionService'
import { normalizeCollection, normalizeProduct } from '../utils/apiAdapters'

const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export function CollectionDetails({ slugOverride }) {
  const params = useParams()
  const slug = slugOverride || params.category
  const localCollection = getCollectionBySlug(slug)

  const [apiCollection, setApiCollection] = useState(null)
  const [apiProducts, setApiProducts] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadCollection() {
      setIsLoading(true)
      setApiCollection(null)
      setApiProducts(null)

      try {
        const [colRes, prodRes] = await Promise.allSettled([
          fetchCollectionBySlug(slug, { signal: controller.signal }),
          fetchCollectionProducts(slug, { page: 1, limit: 24 }, { signal: controller.signal }),
        ])
        if (!active) return

        if (colRes.status === 'fulfilled' && colRes.value?.data?.collection) {
          setApiCollection(normalizeCollection(colRes.value.data.collection))
        }
        if (prodRes.status === 'fulfilled' && Array.isArray(prodRes.value?.data?.products)) {
          setApiProducts(prodRes.value.data.products.map(normalizeProduct).filter(Boolean))
        }
      } catch {
        // Fallback to local collection fixtures
      } finally {
        if (active) setIsLoading(false)
      }
    }

    if (slug) loadCollection()
    return () => {
      active = false
      controller.abort()
    }
  }, [slug])

  const collection = apiCollection || localCollection

  if (isLoading && !collection) {
    return <PageLoader label="Loading collection..." />
  }

  if (!collection) {
    return (
      <section className="flex flex-1 items-center bg-cream py-28 sm:py-36">
        <Container className="text-center">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
            Collection Lookup
          </p>
          <h1 className="mt-4 font-serif text-4xl font-normal text-charcoal sm:text-6xl">
            Collection Not Found
          </h1>
          <p className="mx-auto mt-5 max-w-md font-sans text-[14.5px] leading-relaxed text-charcoal/70">
            The curated collection you are looking for does not exist or has
            moved. Explore our six signature edits below.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:bg-deep-walnut"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Back to Collections</span>
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center border border-charcoal/25 px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors hover:border-charcoal"
            >
              Shop All Furniture
            </Link>
          </div>
        </Container>
      </section>
    )
  }

  const products =
    apiProducts !== null
      ? apiProducts
      : localCollection
        ? getCollectionProducts(localCollection)
        : []
  const related = getRelatedCollections(collection.slug, 3)

  return (
    <div className="bg-cream">
      {/* Large Editorial Hero */}
      <section className="relative flex min-h-[460px] w-full items-end overflow-hidden bg-charcoal sm:min-h-[540px] lg:min-h-[600px]">
        <motion.img
          src={collection.heroImage}
          alt={collection.name}
          initial={{ scale: 1.06, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.15, ease: EDITORIAL_EASE }}
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(41,37,31,0.22) 0%, rgba(41,37,31,0.45) 45%, rgba(41,37,31,0.82) 100%)',
          }}
        />

        <Container className="relative z-10 py-14 sm:py-20">
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-beige transition-colors hover:text-cream"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Back to Collections</span>
          </Link>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: EDITORIAL_EASE }}
            className="mt-6 font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-beige"
          >
            Collection {collection.number}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.18, ease: EDITORIAL_EASE }}
            className="mt-3 max-w-3xl font-serif text-[2.75rem] font-normal leading-[1.06] text-cream sm:text-[3.85rem] lg:text-[4.4rem]"
          >
            {collection.name}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.78, delay: 0.3, ease: EDITORIAL_EASE }}
            className="mt-4 max-w-xl font-sans text-[15px] leading-relaxed text-cream/86"
          >
            {collection.description}
          </motion.p>
        </Container>
      </section>

      {/* Editorial Introduction */}
      <section className="border-b border-charcoal/10 bg-beige/30 py-16 sm:py-20">
        <Container>
          <AnimatedSection className="mx-auto max-w-3xl text-center">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
              {collection.subtitle}
            </p>
            <p className="mt-5 font-serif text-[1.55rem] font-normal leading-[1.5] text-charcoal sm:text-[1.85rem]">
              {collection.editorialIntro}
            </p>
            {collection.categories?.length > 0 && (
              <p className="mt-6 font-sans text-[11px] uppercase tracking-[0.22em] text-deep-walnut">
                Featuring: {collection.categories.join('  ·  ')}
              </p>
            )}
          </AnimatedSection>
        </Container>
      </section>

      {/* Curated Collection Pieces */}
      <section className="py-20 sm:py-24 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="Curated Selection"
            title={`Pieces in ${collection.name}`}
            description={`${products.length} thoughtfully paired ${
              products.length === 1 ? 'piece' : 'pieces'
            } from the AUREVA catalog.`}
            actionLabel="Browse Full Shop"
            actionTo="/shop"
          />

          <div className="mt-14">
            <CollectionProductList products={products} />
          </div>
        </Container>
      </section>

      {/* Related Collections */}
      <section className="border-t border-charcoal/10 bg-beige/35 py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Continue Exploring"
            title="Related Collections"
            actionLabel="All Collections"
            actionTo="/collections"
          />

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
            {related.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.08,
                  ease: EDITORIAL_EASE,
                }}
                className="group"
              >
                <Link to={`/collections/${item.slug}`} className="block">
                  <div className="aspect-[4/3] overflow-hidden bg-beige">
                    <img
                      src={item.coverImage}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                  </div>
                  <p className="mt-4 font-sans text-[10px] uppercase tracking-[0.22em] text-walnut">
                    Collection {item.number}
                  </p>
                  <h3 className="mt-1 font-serif text-[1.6rem] font-normal text-charcoal transition-colors group-hover:text-deep-walnut">
                    {item.name}
                  </h3>
                  <span className="mt-2 inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal/78 transition-colors group-hover:text-deep-walnut">
                    <span>Explore</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={1.5}
                    />
                  </span>
                </Link>
              </motion.article>
            ))}
          </div>
        </Container>
      </section>
    </div>
  )
}
