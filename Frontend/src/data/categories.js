import catBedroom from '../assets/images/cat-bedroom.jpg'
import catDecor from '../assets/images/cat-decor.jpg'
import catDining from '../assets/images/cat-dining.jpg'
import catLiving from '../assets/images/cat-living.jpg'
import catOffice from '../assets/images/cat-office.jpg'
import catOutdoor from '../assets/images/cat-outdoor.jpg'
import inspirationBedroom from '../assets/images/inspiration-bedroom.jpg'
import inspirationDining from '../assets/images/inspiration-dining.jpg'
import inspirationLiving from '../assets/images/inspiration-living.jpg'

export const CATEGORIES = [
  {
    id: 'living',
    slug: 'living',
    name: 'Living Room',
    itemCount: '24 Pieces',
    image: catLiving,
  },
  {
    id: 'bedroom',
    slug: 'bedroom',
    name: 'Bedroom',
    itemCount: '18 Pieces',
    image: catBedroom,
  },
  {
    id: 'dining',
    slug: 'dining',
    name: 'Dining Room',
    itemCount: '21 Pieces',
    image: catDining,
  },
  {
    id: 'office',
    slug: 'office',
    name: 'Office Furniture',
    itemCount: '14 Pieces',
    image: catOffice,
  },
  {
    id: 'outdoor',
    slug: 'outdoor',
    name: 'Outdoor Living',
    itemCount: '12 Pieces',
    image: catOutdoor,
  },
  {
    id: 'decor',
    slug: 'decor',
    name: 'Decor & Accessories',
    itemCount: '32 Pieces',
    image: catDecor,
  },
]

export const INSPIRATION_STORIES = [
  {
    id: 'story-living',
    eyebrow: 'Living Sanctuary',
    title: 'The Art of Living Rooms.',
    image: inspirationLiving,
    to: '/collections/living',
  },
  {
    id: 'story-bedroom',
    eyebrow: 'Rest & Stillness',
    title: 'Bedroom Retreats.',
    image: inspirationBedroom,
    to: '/collections/bedroom',
  },
  {
    id: 'story-dining',
    eyebrow: 'Gathered Around Timber',
    title: 'Dining, Reimagined.',
    image: inspirationDining,
    to: '/collections/dining',
  },
]
