/**
 * Shared design tokens, camera presets, and scene bounds for AUREVA Explore Home.
 * Strictly aligned with AUREVA's Luxury Minimal brand palette.
 */

export const EXPLORE_COLORS = Object.freeze({
  cream: '#F4EFE6',
  beige: '#E4D5C2',
  walnut: '#A47C59',
  deepWalnut: '#684B38',
  charcoal: '#29251F',
  plasterLight: '#EFE8DC',
  plasterWarm: '#E7DDD0',
  oakFloor: '#C9B396',
  oakGrain: '#B39876',
  walnutFloor: '#A98A69',
  stoneFloor: '#DDD4C6',
  stoneGrout: '#C7BCAA',
  linen: '#EAE2D7',
  rugWarm: '#D9CEC0',
  rugSand: '#CFC3B2',
  brass: '#B89768',
  slab: '#D7CCC0',
  glassTint: '#D8DED9',
  background: '#EAE2D4',
})

export const CAMERA_PRESETS = Object.freeze({
  overview: {
    id: 'overview',
    label: 'Complete Home',
    position: [14.8, 12.6, 17.4],
    mobilePosition: [18.5, 16.5, 22.8],
    target: [0, 0.85, 0.1],
    fov: 36,
  },
})

export const ORBIT_CONSTRAINTS = Object.freeze({
  minDistance: 6.0,
  maxDistance: 36.0,
  minPolarAngle: Math.PI * 0.14,
  maxPolarAngle: Math.PI * 0.45, // Stay cleanly above floor slab
  dampingFactor: 0.06,
  rotateSpeed: 0.62,
  zoomSpeed: 0.85,
  panSpeed: 0.55,
})

export const HOUSE_DIMENSIONS = Object.freeze({
  totalWidth: 14.0, // X: -7.0 -> +7.0
  totalDepth: 11.2, // Z: -5.6 -> +5.6
  splitX: 0.0, // West/East interior partition
  splitZ: -0.2, // North/South interior partition
  wallHeight: 2.95,
  lowWallHeight: 0.28, // Front cutaway curb for unobstructed dollhouse view
  outerWallThickness: 0.24,
  innerWallThickness: 0.18,
  floorThickness: 0.26,
  baseboardHeight: 0.14,
  baseboardDepth: 0.03,
})
