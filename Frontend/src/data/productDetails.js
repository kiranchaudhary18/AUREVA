import brandIntro from '../assets/images/brand-intro.jpg'
import catBedroom from '../assets/images/cat-bedroom.jpg'
import catDecor from '../assets/images/cat-decor.jpg'
import catDining from '../assets/images/cat-dining.jpg'
import catLiving from '../assets/images/cat-living.jpg'
import catOffice from '../assets/images/cat-office.jpg'
import catOutdoor from '../assets/images/cat-outdoor.jpg'
import editorialBanner from '../assets/images/editorial-banner.jpg'
import heroImage from '../assets/images/hero.jpg'
import inspirationBedroom from '../assets/images/inspiration-bedroom.jpg'
import inspirationDining from '../assets/images/inspiration-dining.jpg'
import inspirationLiving from '../assets/images/inspiration-living.jpg'
import shopHero from '../assets/images/shop-hero.jpg'
import { ALL_PRODUCTS } from './products'
import { SAMPLE_REVIEWS_BY_CATEGORY } from './reviews'

export const PRODUCT_COLOR_OPTIONS = [
  { name: 'Sand Beige', hex: '#E4D5C2', slideIndex: 0 },
  { name: 'Walnut Brown', hex: '#684B38', slideIndex: 1 },
  { name: 'Ivory White', hex: '#FAF8F4', slideIndex: 2 },
  { name: 'Charcoal Grey', hex: '#29251F', slideIndex: 3 },
]

export const PRODUCT_MATERIAL_OPTIONS = [
  { id: 'fabric', label: 'Premium Fabric', priceDelta: 0, note: 'Breathable woven linen & bouclé' },
  { id: 'leather', label: 'Genuine Leather', priceDelta: 6500, note: 'Full-grain aniline leather' },
  { id: 'velvet', label: 'Velvet', priceDelta: 3500, note: 'Matte cotton-blend performance velvet' },
]

const CATEGORY_CONTEXT_IMAGES = {
  living: [
    { src: heroImage, label: 'In a Living Space' },
    { src: inspirationLiving, label: 'Architectural View' },
    { src: catLiving, label: 'Interior Styling' },
    { src: brandIntro, label: 'Material Details' },
  ],
  bedroom: [
    { src: catBedroom, label: 'Bedroom Sanctuary' },
    { src: inspirationBedroom, label: 'Styled Suite' },
    { src: brandIntro, label: 'Timber Detail' },
    { src: editorialBanner, label: 'Interior Mood' },
  ],
  dining: [
    { src: catDining, label: 'Dining Setting' },
    { src: inspirationDining, label: 'Sunlit View' },
    { src: editorialBanner, label: 'Editorial Space' },
    { src: brandIntro, label: 'Surface Craft' },
  ],
  office: [
    { src: catOffice, label: 'Studio Workspace' },
    { src: shopHero, label: 'Interior Context' },
    { src: brandIntro, label: 'Timber Finish' },
    { src: editorialBanner, label: 'Room Pairing' },
  ],
  outdoor: [
    { src: catOutdoor, label: 'Terrace Pavilion' },
    { src: editorialBanner, label: 'Architectural Setting' },
    { src: inspirationLiving, label: 'Natural Light' },
    { src: brandIntro, label: 'Craft Detail' },
  ],
  decor: [
    { src: catDecor, label: 'Styled Vignette' },
    { src: brandIntro, label: 'Material Close-Up' },
    { src: inspirationLiving, label: 'Living Pairing' },
    { src: heroImage, label: 'Room Context' },
  ],
}

const SIZE_PRESETS = {
  sofa: [
    { label: '2-Seater', dimensions: '188 W × 92 D × 78 H cm', priceDelta: -6000 },
    { label: '3-Seater', dimensions: '228 W × 94 D × 78 H cm', priceDelta: 0 },
    { label: 'L-Shape Lounge', dimensions: '286 W × 162 D × 78 H cm', priceDelta: 14000 },
  ],
  bed: [
    { label: 'Queen', dimensions: '168 W × 216 D × 104 H cm', priceDelta: -5000 },
    { label: 'King', dimensions: '198 W × 216 D × 104 H cm', priceDelta: 0 },
    { label: 'Super King', dimensions: '216 W × 222 D × 104 H cm', priceDelta: 7500 },
  ],
  diningTable: [
    { label: '4-Seater', dimensions: '160 W × 90 D × 75 H cm', priceDelta: -6000 },
    { label: '6-Seater', dimensions: '210 W × 95 D × 75 H cm', priceDelta: 0 },
    { label: '8-Seater', dimensions: '250 W × 100 D × 75 H cm', priceDelta: 9000 },
  ],
  storage: [
    { label: 'Standard', dimensions: '160 W × 42 D × 76 H cm', priceDelta: 0 },
    { label: 'Wide', dimensions: '200 W × 45 D × 76 H cm', priceDelta: 6500 },
  ],
}

const WEIGHT_BY_CATEGORY = {
  living: '46 kg',
  bedroom: '64 kg',
  dining: '52 kg',
  office: '38 kg',
  outdoor: '58 kg',
  decor: '14 kg',
}

const SKU_PREFIX = {
  living: 'LIV',
  bedroom: 'BED',
  dining: 'DIN',
  office: 'OFF',
  outdoor: 'OUT',
  decor: 'DEC',
}

function getSilhouette(product) {
  const lower = product.name.toLowerCase()
  if (lower.includes('sofa')) return 'sofa'
  if (lower.includes('bed') && !lower.includes('bedside')) return 'bed'
  if (lower.includes('chair')) return 'chair'
  if (lower.includes('lamp')) return 'lamp'
  if (lower.includes('mirror')) return 'mirror'
  if (
    lower.includes('sideboard') ||
    lower.includes('bookshelf') ||
    lower.includes('wardrobe') ||
    lower.includes('nightstand') ||
    lower.includes('bedside')
  ) {
    return 'storage'
  }
  return 'table'
}

function parseDimensions(dimStr = '') {
  const widthMatch = dimStr.match(/(\d+)\s*W/i)
  const depthMatch = dimStr.match(/(\d+)\s*D/i)
  const heightMatch = dimStr.match(/(\d+)\s*H/i)
  const diaMatch = dimStr.match(/(\d+)\s*Dia/i)

  if (diaMatch) {
    return {
      width: `${diaMatch[1]} cm (Dia)`,
      depth: depthMatch ? `${depthMatch[1]} cm` : '3 cm',
      height: `${diaMatch[1]} cm (Dia)`,
    }
  }

  return {
    width: widthMatch ? `${widthMatch[1]} cm` : '—',
    depth: depthMatch ? `${depthMatch[1]} cm` : '—',
    height: heightMatch ? `${heightMatch[1]} cm` : '—',
  }
}

function getSizeOptions(product) {
  const lower = product.name.toLowerCase()
  if (lower.includes('sofa')) return SIZE_PRESETS.sofa
  if (lower.includes('bed') && !lower.includes('bedside')) return SIZE_PRESETS.bed
  if (lower.includes('dining table')) return SIZE_PRESETS.diningTable
  if (lower.includes('sideboard') || lower.includes('console')) {
    return SIZE_PRESETS.storage
  }
  return []
}

function getAssemblyText(product) {
  const silhouette = getSilhouette(product)
  if (silhouette === 'lamp' || silhouette === 'mirror') {
    return 'No assembly required — arrives ready to place.'
  }
  if (silhouette === 'bed' || silhouette === 'storage') {
    return 'Complimentary white-glove assembly included at delivery.'
  }
  return 'Minimal tool-free leg attachment (~10 minutes).'
}

function getWeight(product) {
  const lower = product.name.toLowerCase()
  if (lower.includes('lamp')) return '6.5 kg'
  if (lower.includes('mirror')) return '11 kg'
  if (lower.includes('chair')) return '12 kg'
  if (lower.includes('nightstand') || lower.includes('bedside')) return '18 kg'
  if (lower.includes('coffee table')) return '26 kg'
  if (lower.includes('wardrobe')) return '92 kg'
  if (lower.includes('sofa')) return '68 kg'
  if (lower.includes('bed')) return '76 kg'
  return WEIGHT_BY_CATEGORY[product.categoryKey] || '32 kg'
}

export function getProductById(productId) {
  return ALL_PRODUCTS.find((item) => item.id === productId) || null
}

export function getProductDetails(product) {
  if (!product) return null

  const index = Math.max(
    0,
    ALL_PRODUCTS.findIndex((p) => p.id === product.id),
  )
  const prefix = SKU_PREFIX[product.categoryKey] || 'FUR'
  const sku = `AUR-${prefix}-${String(index + 1).padStart(3, '0')}`
  const stockCount = product.inStock === false ? 0 : 4 + ((index * 3) % 8)

  const contextSlides =
    CATEGORY_CONTEXT_IMAGES[product.categoryKey] ||
    CATEGORY_CONTEXT_IMAGES.living

  const gallery = [
    { src: product.image, label: 'Front View' },
    contextSlides[0],
    contextSlides[1],
    contextSlides[2],
    contextSlides[3],
  ]

  const parsedDims = parseDimensions(product.dimensions)
  const weight = getWeight(product)
  const sizeOptions = getSizeOptions(product)
  const silhouette = getSilhouette(product)
  const assembly = getAssemblyText(product)

  const longDescription = `${product.description} Crafted in limited batches with sustainably sourced timber and tactile natural finishes, the ${product.name} is proportioned to anchor serene contemporary interiors for decades. Every edge, seam, and contact surface is inspected by hand in our atelier prior to white-glove dispatch.`

  const reviews = SAMPLE_REVIEWS_BY_CATEGORY[product.categoryKey] || SAMPLE_REVIEWS_BY_CATEGORY.living

  // Related products: prioritize same category, then same materialType
  const otherProducts = ALL_PRODUCTS.filter((p) => p.id !== product.id)
  const sameCategory = otherProducts.filter(
    (p) => p.categoryKey === product.categoryKey,
  )
  const sameMaterial = otherProducts.filter(
    (p) =>
      p.categoryKey !== product.categoryKey &&
      p.materialType === product.materialType,
  )
  const fallback = otherProducts.filter(
    (p) =>
      p.categoryKey !== product.categoryKey &&
      p.materialType !== product.materialType,
  )
  const relatedProducts = [...sameCategory, ...sameMaterial, ...fallback].slice(
    0,
    4,
  )

  return {
    ...product,
    sku,
    stockCount,
    gallery,
    silhouette,
    parsedDimensions: {
      ...parsedDims,
      weight,
    },
    weight,
    assembly,
    warranty: '10-Year Structural Warranty',
    colorOptions: PRODUCT_COLOR_OPTIONS,
    materialOptions: PRODUCT_MATERIAL_OPTIONS,
    sizeOptions,
    longDescription,
    reviews,
    relatedProducts,
  }
}
