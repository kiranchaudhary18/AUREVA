import livingOfferImage from '../assets/images/inspiration-living.jpg'
import bedroomOfferImage from '../assets/images/inspiration-bedroom.jpg'
import diningOfferImage from '../assets/images/inspiration-dining.jpg'

/**
 * Product-specific promotional campaigns for AUREVA – Furniture & Living.
 *
 * All product IDs match src/data/products.js (single source of truth).
 * Discount labels below are configurable demo campaign metadata; individual
 * product pricing in Cart & Checkout always follows src/data/products.js
 * until campaign-level backend pricing rules are connected.
 */

export const PROMOTIONAL_OFFERS = [
  {
    id: 'living-room-refresh',
    slug: 'living-room-refresh',
    title: 'Living Room Refresh',
    subtitle: 'Quiet Comfort for Gathering Spaces.',
    description:
      'Discover selected sofas, lounge chairs, and coffee tables curated to bring warm architectural balance to your living room.',
    discountLabel: 'Up to 25% OFF',
    bannerImage: livingOfferImage,
    ctaText: 'Claim Offer',
    startDate: '2026-01-01T00:00:00+05:30',
    endDate: '2027-12-31T23:59:59+05:30',
    isActive: true,
    priority: 1,
    displayFrequency: 'page-load',
    offerDescription:
      'Explore our curated living room edit featuring tailored upholstery, solid oak coffee tables, and sculptural lounge seating. This frontend campaign highlights eligible pieces from our Living Room collection.',
    terms: [
      'Offer applies to the selected Living Room furniture listed on this campaign page.',
      'Individual product prices reflect current storefront catalog pricing; campaign-wide checkout discounting is not yet connected in this frontend demo.',
      'Availability may vary by finish, material, and stock status.',
      'Campaign dates and discount labels are configurable demo metadata pending final confirmation.',
    ],
    applicableProductIds: [
      'arlo-lounge-sofa',
      'nordic-oak-coffee-table',
      'haven-accent-chair',
      'milo-lounge-chair',
      'terra-console-table',
    ],
    applicableCategories: ['Living Room'],
  },
  {
    id: 'bedroom-comfort-sale',
    slug: 'bedroom-comfort-sale',
    title: 'Bedroom Comfort Sale',
    subtitle: 'Serene Pieces for Restful Evenings.',
    description:
      'Explore selected beds, nightstands, and bedroom storage designed around calm tones, natural grain, and everyday ease.',
    discountLabel: 'Up to 20% OFF',
    bannerImage: bedroomOfferImage,
    ctaText: 'Claim Offer',
    startDate: '2026-01-01T00:00:00+05:30',
    endDate: '2027-12-31T23:59:59+05:30',
    isActive: true,
    priority: 2,
    displayFrequency: 'page-load',
    offerDescription:
      'Transform your bedroom into a quiet retreat with our featured bed frames, bedside tables, and wardrobe designs. Browse eligible pieces linked directly from our Bedroom catalog.',
    terms: [
      'Offer applies to the selected Bedroom furniture listed on this campaign page.',
      'Displayed prices reflect current storefront catalog pricing; no simulated checkout discount is applied automatically.',
      'Stock availability and dimensions should be reviewed on each product details page prior to ordering.',
      'Campaign dates and discount labels are configurable demo metadata pending final confirmation.',
    ],
    applicableProductIds: [
      'solace-king-bed',
      'kova-nightstand',
      'haven-bedside-table',
      'camden-wardrobe',
    ],
    applicableCategories: ['Bedroom'],
  },
  {
    id: 'dining-space-special',
    slug: 'dining-space-special',
    title: 'Dining Space Special',
    subtitle: 'Crafted for Shared Meals & Moments.',
    description:
      'Browse selected dining tables, sculpted chairs, and sideboards made to anchor unhurried conversations around the table.',
    discountLabel: 'Up to 15% OFF',
    bannerImage: diningOfferImage,
    ctaText: 'Claim Offer',
    startDate: '2026-01-01T00:00:00+05:30',
    endDate: '2027-12-31T23:59:59+05:30',
    isActive: true,
    priority: 3,
    displayFrequency: 'page-load',
    offerDescription:
      'Curate a warm dining room with architectural solid-wood tables, fluted sideboards, and comfortable dining seating drawn directly from our Dining Room catalog.',
    terms: [
      'Offer applies to the selected Dining Room furniture listed on this campaign page.',
      'Displayed prices reflect current storefront catalog pricing; campaign-level price recalculation is not yet connected in this frontend demo.',
      'Please verify table and seating dimensions for your room layout before ordering.',
      'Campaign dates and discount labels are configurable demo metadata pending final confirmation.',
    ],
    applicableProductIds: [
      'forma-dining-table',
      'elara-sideboard',
      'vera-dining-chair',
      'luna-dining-chair',
    ],
    applicableCategories: ['Dining Room'],
  },
]

export function getOfferBySlug(slug, offers = PROMOTIONAL_OFFERS) {
  if (!slug || !Array.isArray(offers)) return null
  return offers.find((offer) => offer.slug === slug) || null
}

/**
 * Returns products matching an offer's applicableProductIds or applicableCategories
 * without duplicating product records or mutating catalog prices.
 */
export function getEligibleProductsForOffer(offer, products) {
  if (!offer || !Array.isArray(products)) return []

  const idSet = new Set(
    Array.isArray(offer.applicableProductIds) ? offer.applicableProductIds : [],
  )
  const categorySet = new Set(
    Array.isArray(offer.applicableCategories)
      ? offer.applicableCategories.map((c) => String(c).toLowerCase())
      : [],
  )

  return products.filter((product) => {
    const matchesId = idSet.has(product.id)
    const matchesCategory =
      categorySet.size > 0 &&
      categorySet.has(String(product.category || '').toLowerCase())
    return matchesId || matchesCategory
  })
}
