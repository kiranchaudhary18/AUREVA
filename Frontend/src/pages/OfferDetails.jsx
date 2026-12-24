import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { AnimatedSection } from '../components/common/AnimatedSection'
import { Container } from '../components/common/Container'
import { PageLoader } from '../components/common/PageLoader'
import { SectionHeading } from '../components/common/SectionHeading'
import { OfferHero } from '../components/offers/OfferHero'
import { OfferProductGrid } from '../components/offers/OfferProductGrid'
import { OfferTerms } from '../components/offers/OfferTerms'
import {
  getEligibleProductsForOffer,
  getOfferBySlug,
} from '../data/offers'
import { ALL_PRODUCTS } from '../data/products'
import { useOffer } from '../hooks/useOffer'
import { fetchOfferBySlug, fetchOfferProducts } from '../services/offerService'
import { normalizeOffer, normalizeProduct } from '../utils/apiAdapters'

export function OfferDetails() {
  const { slug } = useParams()
  const { activeOffers } = useOffer()

  const [apiOffer, setApiOffer] = useState(null)
  const [apiProducts, setApiProducts] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadOffer() {
      setIsLoading(true)
      setApiOffer(null)
      setApiProducts(null)

      try {
        const [offerRes, prodRes] = await Promise.allSettled([
          fetchOfferBySlug(slug, { signal: controller.signal }),
          fetchOfferProducts(slug, { page: 1, limit: 24 }, { signal: controller.signal }),
        ])
        if (!active) return

        if (offerRes.status === 'fulfilled' && offerRes.value?.data?.offer) {
          setApiOffer(normalizeOffer(offerRes.value.data.offer))
        }
        if (prodRes.status === 'fulfilled' && Array.isArray(prodRes.value?.data?.products)) {
          setApiProducts(prodRes.value.data.products.map(normalizeProduct).filter(Boolean))
        }
      } catch {
        // Fallback cleanly to local campaign data
      } finally {
        if (active) setIsLoading(false)
      }
    }

    if (slug) loadOffer()
    return () => {
      active = false
      controller.abort()
    }
  }, [slug])

  const localOffer = useMemo(() => getOfferBySlug(slug), [slug])
  const offer = apiOffer || localOffer

  const eligibleProducts = useMemo(() => {
    if (apiProducts !== null) return apiProducts
    return localOffer ? getEligibleProductsForOffer(localOffer, ALL_PRODUCTS) : []
  }, [apiProducts, localOffer])

  const relatedOffers = useMemo(
    () => activeOffers.filter((item) => item.slug !== slug),
    [activeOffers, slug],
  )

  const handleExploreClick = () => {
    const target = document.getElementById('eligible-products')
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  if (isLoading && !offer) {
    return <PageLoader label="Loading offer details..." />
  }

  if (!offer) {
    return (
      <section className="flex flex-1 items-center bg-cream py-28 text-center">
        <Container>
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-walnut">
            Offer Not Found
          </p>
          <h1 className="mt-4 font-serif text-[2.5rem] font-normal leading-tight text-charcoal sm:text-[3.3rem]">
            We couldn&apos;t find that offer.
          </h1>
          <p className="mx-auto mt-4 max-w-md font-sans text-[15px] leading-relaxed text-charcoal/74">
            This promotional campaign may have moved or is no longer available.
            Explore our current furniture collection below.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/shop"
              className="inline-flex min-w-[200px] items-center justify-center gap-2 border border-charcoal bg-charcoal px-8 py-4 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:border-deep-walnut hover:bg-deep-walnut"
            >
              <span>Explore Furniture</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
            <Link
              to="/"
              className="inline-flex min-w-[200px] items-center justify-center border border-charcoal/35 px-8 py-4 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors hover:border-charcoal"
            >
              Back to Home
            </Link>
          </div>
        </Container>
      </section>
    )
  }

  return (
    <div className="bg-cream text-charcoal">
      <OfferHero offer={offer} onExploreClick={handleExploreClick} />

      {/* Campaign Overview */}
      <section className="border-b border-charcoal/10 bg-beige/30 py-14 sm:py-16">
        <Container>
          <AnimatedSection className="mx-auto max-w-3xl text-center">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.26em] text-walnut">
              About This Campaign
            </p>
            <p className="mt-4 font-sans text-[15.5px] leading-[1.85] text-charcoal/78">
              {offer.offerDescription || offer.description}
            </p>
            {Array.isArray(offer.applicableCategories) &&
              offer.applicableCategories.length > 0 && (
                <p className="mt-4 font-sans text-[11.5px] font-medium uppercase tracking-[0.2em] text-deep-walnut">
                  Included Categories: {offer.applicableCategories.join(' · ')}
                </p>
              )}
          </AnimatedSection>
        </Container>
      </section>

      <OfferProductGrid offer={offer} products={eligibleProducts} />
      <OfferTerms offer={offer} />

      {/* Related Active Offers */}
      {relatedOffers.length > 0 && (
        <section className="border-t border-charcoal/10 bg-cream py-20 sm:py-24">
          <Container>
            <SectionHeading
              eyebrow="More Campaigns"
              title="Related Special Offers"
              align="center"
            />

            <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2">
              {relatedOffers.map((related, index) => (
                <AnimatedSection
                  key={related.id}
                  delay={index * 0.08}
                  className="h-full"
                >
                  <Link
                    to={`/offers/${related.slug}`}
                    className="group flex h-full flex-col overflow-hidden border border-charcoal/12 bg-cream transition-colors duration-300 hover:border-walnut"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-beige">
                      <img
                        src={related.bannerImage}
                        alt={related.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                      {related.discountLabel && (
                        <span className="absolute left-4 top-4 bg-charcoal/85 px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-cream">
                          {related.discountLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-7">
                      <h3 className="font-serif text-[1.65rem] font-normal leading-snug text-charcoal transition-colors group-hover:text-deep-walnut">
                        {related.title}
                      </h3>
                      <p className="mt-2 font-sans text-[14px] leading-[1.75] text-charcoal/72">
                        {related.description}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-2 pt-5 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-deep-walnut transition-colors group-hover:text-charcoal">
                        <span>Explore Offer</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                          strokeWidth={1.5}
                        />
                      </span>
                    </div>
                  </Link>
                </AnimatedSection>
              ))}
            </div>
          </Container>
        </section>
      )}
    </div>
  )
}
