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
import { ALL_PRODUCTS } from './products'

/**
 * Curated editorial furniture collections.
 * Every collection references real product IDs from src/data/products.js
 * without duplicating product information.
 */
export const COLLECTIONS = [
  {
    id: 'living-edit',
    number: '01',
    slug: 'living-edit',
    name: 'The Living Edit',
    subtitle: 'Where Comfort Meets Character.',
    description:
      'Comfortable and timeless pieces for the heart of your home.',
    editorialIntro:
      'Designed as a calm backdrop for everyday gathering, The Living Edit pairs low-profile upholstered seating with warm solid walnut surfaces and tactile natural rugs. Every silhouette balances generous comfort with architectural restraint.',
    heroImage: heroImage,
    coverImage: catLiving,
    categories: ['Sofas', 'Coffee Tables', 'Accent Chairs'],
    productIds: [
      'arlo-lounge-sofa',
      'nordic-oak-coffee-table',
      'haven-accent-chair',
      'milo-lounge-chair',
      'terra-console-table',
    ],
    featuredProductIds: [
      'arlo-lounge-sofa',
      'nordic-oak-coffee-table',
      'haven-accent-chair',
    ],
    aspect: 'aspect-[4/5]',
  },
  {
    id: 'bedroom-retreat',
    number: '02',
    slug: 'bedroom-retreat',
    name: 'Bedroom Retreat',
    subtitle: 'Quiet Architecture for Rest.',
    description:
      'Create a peaceful sanctuary with thoughtfully designed bedroom furniture.',
    editorialIntro:
      'Soft oatmeal linens, fluted walnut bedsides, and grounded timber platforms compose a restful retreat free from visual clutter. Each piece is proportioned to welcome morning light and calm evening routines.',
    heroImage: catBedroom,
    coverImage: inspirationBedroom,
    categories: ['Beds', 'Bedside Tables', 'Wardrobes'],
    productIds: [
      'solace-king-bed',
      'haven-bedside-table',
      'kova-nightstand',
      'camden-wardrobe',
    ],
    aspect: 'aspect-[16/11]',
  },
  {
    id: 'modern-dining',
    number: '03',
    slug: 'modern-dining',
    name: 'Modern Dining',
    subtitle: 'Gathered Around Solid Timber.',
    description:
      'Bring people together around beautifully designed dining furniture.',
    editorialIntro:
      'From lingering weekend lunches to intimate evening dinners, Modern Dining centers on sculptural solid walnut tables, bentwood chairs, and fluted credenzas shaped for effortless hospitality.',
    heroImage: editorialBanner,
    coverImage: catDining,
    categories: ['Dining Tables', 'Dining Chairs', 'Sideboards'],
    productIds: [
      'forma-dining-table',
      'vera-dining-chair',
      'luna-dining-chair',
      'elara-sideboard',
    ],
    aspect: 'aspect-[4/5]',
  },
  {
    id: 'workspace-essentials',
    number: '04',
    slug: 'workspace-essentials',
    name: 'Workspace Essentials',
    subtitle: 'Calm Focus, Refined Form.',
    description:
      'Functional and refined furniture for a more inspiring workspace.',
    editorialIntro:
      'Home studies deserve the same serenity as living spaces. Workspace Essentials unites clean timber work surfaces, structured shelving, and understated task lighting for quiet concentration.',
    heroImage: catOffice,
    coverImage: catOffice,
    categories: ['Office Desks', 'Office Chairs', 'Bookshelves'],
    productIds: [
      'atlas-office-desk',
      'oslo-bookshelf',
      'haven-accent-chair',
      'aura-floor-lamp',
    ],
    aspect: 'aspect-[16/10]',
  },
  {
    id: 'outdoor-living',
    number: '05',
    slug: 'outdoor-living',
    name: 'Outdoor Living',
    subtitle: 'Open-Air Serenity.',
    description:
      'Bring comfort and style to your outdoor moments.',
    editorialIntro:
      'Extend your living sanctuary onto terraces, verandahs, and courtyards. Weather-conscious upholstery and natural timber accents translate quiet indoor elegance into open air.',
    heroImage: catOutdoor,
    coverImage: catOutdoor,
    categories: ['Outdoor Sofas', 'Outdoor Furniture', 'Accent Pieces'],
    productIds: [
      'cove-outdoor-sofa',
      'nordic-oak-coffee-table',
      'milo-lounge-chair',
    ],
    aspect: 'aspect-[4/3]',
  },
  {
    id: 'minimalist-edit',
    number: '06',
    slug: 'minimalist-edit',
    name: 'The Minimalist Edit',
    subtitle: 'Pure Forms, Warm Neutrals.',
    description:
      'Simple forms, natural tones and furniture that makes a lasting impression.',
    editorialIntro:
      'Honed travertine, warm pale oak, matte charcoal lighting, and sculptural mirrors stripped of unnecessary ornament. The Minimalist Edit celebrates materiality, stillness, and enduring balance.',
    heroImage: catDecor,
    coverImage: brandIntro,
    categories: ['Minimalist Furniture', 'Natural Wood Furniture', 'Neutral Decor'],
    productIds: [
      'siena-travertine-console',
      'luna-table-lamp',
      'aura-floor-lamp',
      'siena-wall-mirror',
      'nordic-oak-coffee-table',
    ],
    aspect: 'aspect-[4/5]',
  },
]

export const EDITORIAL_INSPIRATION_BLOCKS = [
  {
    id: 'unwind',
    label: '01 / Living',
    title: 'A Space to Unwind',
    description:
      'Thoughtful furniture that brings comfort and calm to your everyday living.',
    image: inspirationLiving,
    to: '/collections/living-edit',
  },
  {
    id: 'gather',
    label: '02 / Dining',
    title: 'A Place to Gather',
    description:
      'Dining spaces designed to make every shared moment feel special.',
    image: inspirationDining,
    to: '/collections/modern-dining',
  },
  {
    id: 'create',
    label: '03 / Study',
    title: 'A Corner to Create',
    description:
      'Functional and beautiful spaces that inspire focus and creativity.',
    image: catOffice,
    to: '/collections/workspace-essentials',
  },
]

export function getCollectionBySlug(slug) {
  return COLLECTIONS.find((collection) => collection.slug === slug) || null
}

export function getCollectionProducts(collection, idsOverride = null) {
  if (!collection) return []
  const ids = idsOverride || collection.productIds || []
  return ids
    .map((id) => ALL_PRODUCTS.find((product) => product.id === id))
    .filter(Boolean)
}

export function getRelatedCollections(currentSlug, count = 3) {
  return COLLECTIONS.filter((c) => c.slug !== currentSlug).slice(0, count)
}
