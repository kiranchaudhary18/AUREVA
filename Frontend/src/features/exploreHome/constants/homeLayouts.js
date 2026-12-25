/**
 * Centralized, extensible sample home layout configurations for AUREVA
 * Virtual Home Visit (Step 3).
 *
 * NOTE: All 2D floor-plan coordinates are normalized (0..100 x 0..68) for
 * illustrative previews only — no real-world property area claims or
 * architectural scale accuracy implied.
 */

export const HOME_TYPES = Object.freeze({
  BHK_1: '1bhk',
  BHK_2: '2bhk',
  BHK_3: '3bhk',
  BHK_4: '4bhk',
  VILLA: 'villa',
})

export const HOME_LAYOUTS = Object.freeze([
  {
    layoutId: 'layout-1bhk-modern',
    homeType: HOME_TYPES.BHK_1,
    number: '01',
    title: '1 BHK',
    eyebrow: 'Compact Residence',
    shortDescription:
      'An intimate, thoughtfully planned home focused on effortless everyday living.',
    bedrooms: 1,
    bathrooms: 1,
    hasLivingRoom: true,
    hasDiningRoom: false,
    hasKitchen: true,
    hasWorkspace: false,
    hasFamilyLounge: false,
    livingRoomConfig: { seatingStyle: 'Compact 3-seater lounge', diningNook: true },
    diningRoomConfig: null,
    kitchenConfig: { layout: 'Linear open kitchen' },
    features: [
      '1 Bedroom',
      '1 Living Room',
      '1 Kitchen',
      '1 Bathroom',
    ],
    rooms: [
      { id: 'living-1', name: 'Living Room', category: 'living', x: 6, y: 8, w: 50, h: 52, connections: ['bedroom-1', 'kitchen-1'] },
      { id: 'kitchen-1', name: 'Kitchen', category: 'kitchen', x: 56, y: 8, w: 38, h: 24, connections: ['living-1', 'bath-1'] },
      { id: 'bedroom-1', name: 'Bedroom', category: 'bedroom', x: 56, y: 32, w: 24, h: 28, connections: ['living-1', 'bath-1'] },
      { id: 'bath-1', name: 'Bathroom', category: 'bathroom', x: 80, y: 32, w: 14, h: 28, connections: ['bedroom-1', 'kitchen-1'] },
    ],
    doorways: [
      { x1: 56, y1: 18, x2: 56, y2: 24 },
      { x1: 56, y1: 42, x2: 56, y2: 49 },
      { x1: 80, y1: 43, x2: 80, y2: 49 },
    ],
  },
  {
    layoutId: 'layout-2bhk-contemporary',
    homeType: HOME_TYPES.BHK_2,
    number: '02',
    title: '2 BHK',
    eyebrow: 'Balanced Living',
    shortDescription:
      'A harmonious layout balancing welcoming social spaces with two serene bedrooms.',
    bedrooms: 2,
    bathrooms: 2,
    hasLivingRoom: true,
    hasDiningRoom: false,
    hasKitchen: true,
    hasWorkspace: false,
    hasFamilyLounge: false,
    livingRoomConfig: { seatingStyle: 'Spacious sofa & accent chair', diningNook: true },
    diningRoomConfig: null,
    kitchenConfig: { layout: 'L-shaped kitchen' },
    features: [
      '2 Bedrooms',
      '1 Living Room',
      '1 Kitchen',
      '2 Bathrooms',
    ],
    rooms: [
      { id: 'living-1', name: 'Living Room', category: 'living', x: 6, y: 24, w: 40, h: 36, connections: ['kitchen-1', 'bedroom-1', 'bedroom-2'] },
      { id: 'kitchen-1', name: 'Kitchen', category: 'kitchen', x: 6, y: 8, w: 40, h: 16, connections: ['living-1'] },
      { id: 'bedroom-1', name: 'Master Bedroom', category: 'bedroom', x: 46, y: 8, w: 32, h: 26, connections: ['living-1', 'bath-1'] },
      { id: 'bath-1', name: 'En-suite Bath', category: 'bathroom', x: 78, y: 8, w: 16, h: 26, connections: ['bedroom-1'] },
      { id: 'bedroom-2', name: 'Bedroom 2', category: 'bedroom', x: 46, y: 34, w: 32, h: 26, connections: ['living-1', 'bath-2'] },
      { id: 'bath-2', name: 'Bathroom 2', category: 'bathroom', x: 78, y: 34, w: 16, h: 26, connections: ['bedroom-2'] },
    ],
    doorways: [
      { x1: 22, y1: 24, x2: 30, y2: 24 },
      { x1: 46, y1: 27, x2: 46, y2: 33 },
      { x1: 46, y1: 44, x2: 46, y2: 50 },
      { x1: 78, y1: 18, x2: 78, y2: 24 },
      { x1: 78, y1: 44, x2: 78, y2: 50 },
    ],
  },
  {
    layoutId: 'layout-3bhk-family',
    homeType: HOME_TYPES.BHK_3,
    number: '03',
    title: '3 BHK',
    eyebrow: 'Family Home',
    shortDescription:
      'Designed for growing families with three bedrooms, an open living hall, and generous comfort.',
    bedrooms: 3,
    bathrooms: 3,
    hasLivingRoom: true,
    hasDiningRoom: true,
    hasKitchen: true,
    hasWorkspace: false,
    hasFamilyLounge: false,
    livingRoomConfig: { seatingStyle: 'Modular lounge & reading chair', diningNook: false },
    diningRoomConfig: { seatingCapacity: 6, openPlan: true },
    kitchenConfig: { layout: 'Parallel family kitchen' },
    features: [
      '3 Bedrooms',
      '1 Living Room',
      '1 Kitchen',
      '3 Bathrooms',
    ],
    rooms: [
      { id: 'living-1', name: 'Living Room', category: 'living', x: 6, y: 24, w: 34, h: 36, connections: ['dining-1', 'bedroom-1', 'bedroom-2'] },
      { id: 'dining-1', name: 'Dining Area', category: 'dining', x: 40, y: 24, w: 22, h: 18, connections: ['living-1', 'kitchen-1', 'bedroom-3'] },
      { id: 'kitchen-1', name: 'Kitchen', category: 'kitchen', x: 40, y: 8, w: 22, h: 16, connections: ['dining-1'] },
      { id: 'bedroom-1', name: 'Master Bedroom', category: 'bedroom', x: 6, y: 8, w: 22, h: 16, connections: ['living-1', 'bath-1'] },
      { id: 'bath-1', name: 'Bath 1', category: 'bathroom', x: 28, y: 8, w: 12, h: 16, connections: ['bedroom-1'] },
      { id: 'bedroom-2', name: 'Bedroom 2', category: 'bedroom', x: 62, y: 8, w: 22, h: 26, connections: ['dining-1', 'bath-2'] },
      { id: 'bath-2', name: 'Bath 2', category: 'bathroom', x: 84, y: 8, w: 10, h: 26, connections: ['bedroom-2'] },
      { id: 'bedroom-3', name: 'Bedroom 3', category: 'bedroom', x: 62, y: 34, w: 22, h: 26, connections: ['dining-1', 'bath-3'] },
      { id: 'bath-3', name: 'Bath 3', category: 'bathroom', x: 84, y: 34, w: 10, h: 26, connections: ['bedroom-3'] },
    ],
    doorways: [
      { x1: 14, y1: 24, x2: 20, y2: 24 },
      { x1: 40, y1: 30, x2: 40, y2: 36 },
      { x1: 48, y1: 24, x2: 54, y2: 24 },
      { x1: 62, y1: 18, x2: 62, y2: 24 },
      { x1: 62, y1: 44, x2: 62, y2: 50 },
    ],
  },
  {
    layoutId: 'layout-4bhk-residence',
    homeType: HOME_TYPES.BHK_4,
    number: '04',
    title: '4 BHK',
    eyebrow: 'Expansive Living',
    shortDescription:
      'A spacious multi-generational floor plan with four private bedrooms and distinct gathering zones.',
    bedrooms: 4,
    bathrooms: 4,
    hasLivingRoom: true,
    hasDiningRoom: true,
    hasKitchen: true,
    hasWorkspace: false,
    hasFamilyLounge: false,
    livingRoomConfig: { seatingStyle: 'Double-seating formal living', diningNook: false },
    diningRoomConfig: { seatingCapacity: 6, openPlan: true },
    kitchenConfig: { layout: 'Island-ready kitchen' },
    features: [
      '4 Bedrooms',
      '1 Living Room',
      '1 Kitchen',
      'Multiple Bathrooms',
    ],
    rooms: [
      { id: 'bedroom-1', name: 'Master Suite', category: 'bedroom', x: 6, y: 8, w: 24, h: 20, connections: ['living-1', 'bath-1'] },
      { id: 'bath-1', name: 'Bath 1', category: 'bathroom', x: 6, y: 28, w: 12, h: 12, connections: ['bedroom-1'] },
      { id: 'bedroom-2', name: 'Bedroom 2', category: 'bedroom', x: 6, y: 40, w: 24, h: 20, connections: ['living-1', 'bath-2'] },
      { id: 'bath-2', name: 'Bath 2', category: 'bathroom', x: 18, y: 28, w: 12, h: 12, connections: ['bedroom-2'] },
      { id: 'kitchen-1', name: 'Kitchen', category: 'kitchen', x: 30, y: 8, w: 40, h: 16, connections: ['dining-1'] },
      { id: 'dining-1', name: 'Dining', category: 'dining', x: 30, y: 24, w: 40, h: 14, connections: ['kitchen-1', 'living-1'] },
      { id: 'living-1', name: 'Living Room', category: 'living', x: 30, y: 38, w: 40, h: 22, connections: ['dining-1', 'bedroom-1', 'bedroom-2', 'bedroom-3', 'bedroom-4'] },
      { id: 'bedroom-3', name: 'Bedroom 3', category: 'bedroom', x: 70, y: 8, w: 24, h: 20, connections: ['dining-1', 'bath-3'] },
      { id: 'bath-3', name: 'Bath 3', category: 'bathroom', x: 70, y: 28, w: 12, h: 12, connections: ['bedroom-3'] },
      { id: 'bath-4', name: 'Bath 4', category: 'bathroom', x: 82, y: 28, w: 12, h: 12, connections: ['bedroom-4'] },
      { id: 'bedroom-4', name: 'Bedroom 4', category: 'bedroom', x: 70, y: 40, w: 24, h: 20, connections: ['living-1', 'bath-4'] },
    ],
    doorways: [
      { x1: 30, y1: 16, x2: 30, y2: 21 },
      { x1: 30, y1: 46, x2: 30, y2: 52 },
      { x1: 70, y1: 16, x2: 70, y2: 21 },
      { x1: 70, y1: 46, x2: 70, y2: 52 },
      { x1: 46, y1: 24, x2: 54, y2: 24 },
    ],
  },
  {
    layoutId: 'layout-villa-courtyard',
    homeType: HOME_TYPES.VILLA,
    number: '05',
    title: 'Luxury Villa',
    eyebrow: 'Signature Residence',
    shortDescription:
      'An expansive sanctuary pairing a grand living hall, dining suite, family lounge, and optional workspace.',
    bedrooms: 4,
    bathrooms: 4,
    hasLivingRoom: true,
    hasDiningRoom: true,
    hasKitchen: true,
    hasWorkspace: true,
    hasFamilyLounge: true,
    livingRoomConfig: { seatingStyle: 'Grand formal living lounge', diningNook: false },
    diningRoomConfig: { seatingCapacity: 8, openPlan: true },
    kitchenConfig: { layout: 'Chef kitchen & breakfast bar' },
    features: [
      'Spacious Living Area',
      'Multiple Bedrooms',
      'Dining & Kitchen',
      'Family Lounge & Optional Workspace',
    ],
    rooms: [
      // Front (+Z) public & entry zone — Main Entrance opens straight into Grand Living!
      { id: 'lounge-1', name: 'Family Lounge', category: 'lounge', x: 6, y: 34, w: 22, h: 26, connections: ['living-1', 'workspace-1'] },
      { id: 'living-1', name: 'Grand Living', category: 'living', x: 28, y: 34, w: 34, h: 26, connections: ['dining-1', 'lounge-1', 'bedroom-2'] },
      { id: 'bedroom-2', name: 'Guest Suites', category: 'bedroom', x: 62, y: 34, w: 22, h: 26, connections: ['living-1', 'bath-2'] },
      { id: 'bath-2', name: 'Bathrooms', category: 'bathroom', x: 84, y: 34, w: 10, h: 26, connections: ['bedroom-2'] },
      // Rear (-Z) quiet dining, kitchen & private master suite zone
      { id: 'workspace-1', name: 'Workspace', category: 'workspace', x: 6, y: 8, w: 22, h: 26, connections: ['lounge-1', 'dining-1'] },
      { id: 'dining-1', name: 'Dining Room', category: 'dining', x: 28, y: 8, w: 18, h: 26, connections: ['living-1', 'kitchen-1', 'workspace-1'] },
      { id: 'kitchen-1', name: 'Kitchen', category: 'kitchen', x: 46, y: 8, w: 16, h: 26, connections: ['dining-1', 'bedroom-1'] },
      { id: 'bedroom-1', name: 'Master Suite', category: 'bedroom', x: 62, y: 8, w: 22, h: 26, connections: ['dining-1', 'bath-1'] },
      { id: 'bath-1', name: 'Master Bath', category: 'bathroom', x: 84, y: 8, w: 10, h: 26, connections: ['bedroom-1'] },
    ],
    doorways: [
      { x1: 28, y1: 44, x2: 28, y2: 50 },
      { x1: 35, y1: 34, x2: 42, y2: 34 },
      { x1: 62, y1: 44, x2: 62, y2: 50 },
      { x1: 46, y1: 18, x2: 46, y2: 25 },
      { x1: 62, y1: 18, x2: 62, y2: 25 },
    ],
  },
])

export function getHomeLayoutById(layoutId) {
  if (!layoutId) return null
  return HOME_LAYOUTS.find((l) => l.layoutId === layoutId) || null
}

export function getHomeLayoutByType(homeType) {
  if (!homeType) return null
  return HOME_LAYOUTS.find((l) => l.homeType === homeType) || null
}

export function getRoomCountSummary(layout) {
  if (!layout) return ''
  const parts = [`${layout.bedrooms} ${layout.bedrooms === 1 ? 'Bed' : 'Beds'}`]
  parts.push(`${layout.bathrooms} ${layout.bathrooms === 1 ? 'Bath' : 'Baths'}`)
  if (layout.hasDiningRoom) parts.push('Dining')
  if (layout.hasWorkspace) parts.push('Workspace')
  return parts.join(' • ')
}
