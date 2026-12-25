import { getHomeLayoutById, getHomeLayoutByType, HOME_TYPES } from './homeLayouts.js'

/**
 * Centralized 3D exterior visual configurations for each selectable home type (Step 4).
 *
 * NOTE: Footprint dimensions and architectural details are illustrative visual concepts
 * scaled in scene units (~1 unit = 1m) — not claims about real-world property sizes.
 *
 * `modelPath` stays `null` until commercially licensed architectural GLB/GLTF models
 * are placed in `Frontend/public/models/architecture/`. `HouseAssetLoader` seamlessly
 * renders the procedural architectural residence when `modelPath` is `null` or fails.
 */

export const EXTERIOR_CONFIGS = Object.freeze({
  [HOME_TYPES.BHK_1]: {
    homeType: HOME_TYPES.BHK_1,
    architectureStyle: 'Compact Modern Apartment',
    buildingLabel: '1 BHK Residence',
    welcomeMessage: 'An intimate contemporary sanctuary designed around quiet modern living.',
    modelPath: null, // Drop-in: '/models/architecture/1bhk-residence.glb'
    footprint: {
      width: 9.2,
      depth: 7.4,
      floors: 2,
      floorHeight: 3.1,
      plinthHeight: 0.42,
      roofOverhang: 0.55,
      upperSetback: 0.35,
    },
    entrance: {
      x: 0.0,
      doorWidth: 1.28,
      doorHeight: 2.38,
      hingeSide: 'left',
      openAngleDeg: 100,
      porchWidth: 3.6,
      porchDepth: 2.1,
      stepsCount: 2,
      hasCanopy: true,
      hasPergola: false,
      hasSidelight: true,
    },
    balconies: [
      { x: -1.65, floor: 1, width: 4.2, depth: 1.25 },
    ],
    louverScreens: [
      { x: 3.15, floor: 1, width: 1.6, height: 2.75 },
    ],
    upperWindows: [
      { x: -1.65, width: 3.2, height: 2.05 },
      { x: 2.6, width: 1.4, height: 1.85 },
    ],
    groundWindows: [
      { x: -2.8, width: 2.1, height: 1.95 },
      { x: 2.95, width: 1.65, height: 1.9 },
    ],
    hasDoubleHeightAtrium: false,
    hasWaterFeature: false,
    treePositions: [
      [-6.8, -1.2, 1.15],
      [6.4, -0.8, 1.05],
      [-5.9, 5.2, 0.85],
    ],
    shrubPositions: [
      [-3.5, 4.45, 0.58],
      [-2.6, 4.45, 0.45],
      [2.6, 4.45, 0.52],
      [3.4, 4.45, 0.42],
      [-5.2, 2.2, 0.55],
      [5.2, 1.9, 0.5],
    ],
    bollards: [
      [-1.35, 6.2],
      [1.35, 6.2],
      [-1.35, 9.2],
      [1.35, 9.2],
    ],
    camera: {
      overview: {
        position: [13.2, 7.6, 16.4],
        mobilePosition: [16.5, 9.6, 20.8],
        target: [0, 2.7, 0.4],
        limits: { minDistance: 6.5, maxDistance: 32, minPolarAngle: Math.PI * 0.14, maxPolarAngle: Math.PI * 0.47 },
      },
      entrance: {
        position: [1.35, 1.95, 8.75],
        mobilePosition: [1.55, 2.15, 9.95],
        target: [0.0, 1.68, 3.7],
        limits: { minDistance: 2.6, maxDistance: 9.0, minPolarAngle: Math.PI * 0.28, maxPolarAngle: Math.PI * 0.48 },
      },
    },
  },

  [HOME_TYPES.BHK_2]: {
    homeType: HOME_TYPES.BHK_2,
    architectureStyle: 'Modern Apartment Exterior',
    buildingLabel: '2 BHK Residence',
    welcomeMessage: 'Balanced architectural warmth crafted for effortless everyday comfort.',
    modelPath: null,
    footprint: {
      width: 11.4,
      depth: 8.0,
      floors: 2,
      floorHeight: 3.15,
      plinthHeight: 0.44,
      roofOverhang: 0.65,
      upperSetback: 0.28,
    },
    entrance: {
      x: 0.0,
      doorWidth: 1.38,
      doorHeight: 2.42,
      hingeSide: 'left',
      openAngleDeg: 102,
      porchWidth: 4.1,
      porchDepth: 2.25,
      stepsCount: 2,
      hasCanopy: true,
      hasPergola: false,
      hasSidelight: true,
    },
    balconies: [
      { x: -2.4, floor: 1, width: 4.6, depth: 1.35 },
      { x: 3.3, floor: 1, width: 3.1, depth: 1.15 },
    ],
    louverScreens: [
      { x: 0.9, floor: 1, width: 1.55, height: 2.8 },
    ],
    upperWindows: [
      { x: -2.4, width: 3.6, height: 2.1 },
      { x: 3.3, width: 2.3, height: 2.0 },
    ],
    groundWindows: [
      { x: -3.65, width: 2.55, height: 2.05 },
      { x: 3.65, width: 2.55, height: 2.05 },
    ],
    hasDoubleHeightAtrium: false,
    hasWaterFeature: false,
    treePositions: [
      [-7.9, -1.6, 1.2],
      [7.8, -1.1, 1.1],
      [-7.2, 5.4, 0.9],
      [7.0, 5.6, 0.92],
    ],
    shrubPositions: [
      [-4.6, 4.75, 0.58],
      [-3.4, 4.75, 0.48],
      [-2.5, 4.75, 0.42],
      [2.6, 4.75, 0.48],
      [3.6, 4.75, 0.6],
      [4.7, 4.75, 0.44],
    ],
    bollards: [
      [-1.5, 6.7],
      [1.5, 6.7],
      [-1.5, 10.0],
      [1.5, 10.0],
    ],
    camera: {
      overview: {
        position: [15.4, 8.2, 18.6],
        mobilePosition: [18.8, 10.2, 23.0],
        target: [0, 2.85, 0.4],
        limits: { minDistance: 7.0, maxDistance: 36, minPolarAngle: Math.PI * 0.14, maxPolarAngle: Math.PI * 0.47 },
      },
      entrance: {
        position: [1.45, 2.0, 9.2],
        mobilePosition: [1.65, 2.2, 10.5],
        target: [0.0, 1.72, 4.0],
        limits: { minDistance: 2.8, maxDistance: 10.0, minPolarAngle: Math.PI * 0.28, maxPolarAngle: Math.PI * 0.48 },
      },
    },
  },

  [HOME_TYPES.BHK_3]: {
    homeType: HOME_TYPES.BHK_3,
    architectureStyle: 'Spacious Premium Apartment',
    buildingLabel: '3 BHK Residence',
    welcomeMessage: 'Generous proportions, layered balconies, and sunlit spaces for family living.',
    modelPath: null,
    footprint: {
      width: 13.6,
      depth: 8.6,
      floors: 3,
      floorHeight: 3.1,
      plinthHeight: 0.46,
      roofOverhang: 0.72,
      upperSetback: 0.45,
    },
    entrance: {
      x: 0.0,
      doorWidth: 1.5,
      doorHeight: 2.48,
      hingeSide: 'left',
      openAngleDeg: 102,
      porchWidth: 4.5,
      porchDepth: 2.4,
      stepsCount: 3,
      hasCanopy: true,
      hasPergola: true,
      hasSidelight: true,
    },
    balconies: [
      { x: -3.2, floor: 1, width: 5.2, depth: 1.45 },
      { x: 3.8, floor: 1, width: 4.0, depth: 1.3 },
      { x: 0.0, floor: 2, width: 7.8, depth: 1.4 },
    ],
    louverScreens: [
      { x: 0.85, floor: 1, width: 1.9, height: 2.85 },
      { x: -4.85, floor: 2, width: 1.9, height: 2.85 },
    ],
    upperWindows: [
      { x: -3.2, width: 4.1, height: 2.1 },
      { x: 3.8, width: 3.1, height: 2.05 },
    ],
    groundWindows: [
      { x: -4.35, width: 3.1, height: 2.1 },
      { x: 4.35, width: 3.1, height: 2.1 },
    ],
    hasDoubleHeightAtrium: false,
    hasWaterFeature: false,
    treePositions: [
      [-9.2, -1.8, 1.3],
      [9.2, -1.4, 1.25],
      [-8.5, 5.8, 1.0],
      [8.4, 5.9, 1.05],
    ],
    shrubPositions: [
      [-5.6, 5.1, 0.62],
      [-4.2, 5.1, 0.5],
      [-3.1, 5.1, 0.45],
      [3.1, 5.1, 0.5],
      [4.2, 5.1, 0.62],
      [5.6, 5.1, 0.48],
      [-7.2, 2.0, 0.6],
      [7.2, 2.0, 0.58],
    ],
    bollards: [
      [-1.7, 7.2],
      [1.7, 7.2],
      [-1.7, 10.6],
      [1.7, 10.6],
    ],
    camera: {
      overview: {
        position: [18.8, 10.2, 22.8],
        mobilePosition: [23.2, 12.6, 28.0],
        target: [0, 3.8, 0.4],
        limits: { minDistance: 8.5, maxDistance: 42, minPolarAngle: Math.PI * 0.14, maxPolarAngle: Math.PI * 0.47 },
      },
      entrance: {
        position: [1.55, 2.05, 9.8],
        mobilePosition: [1.75, 2.25, 11.1],
        target: [0.0, 1.78, 4.3],
        limits: { minDistance: 2.8, maxDistance: 10.5, minPolarAngle: Math.PI * 0.28, maxPolarAngle: Math.PI * 0.48 },
      },
    },
  },

  [HOME_TYPES.BHK_4]: {
    homeType: HOME_TYPES.BHK_4,
    architectureStyle: 'Luxury Independent Home',
    buildingLabel: '4 BHK Residence',
    welcomeMessage: 'An architectural family estate pairing grand volume with warm natural timber.',
    modelPath: null,
    footprint: {
      width: 15.8,
      depth: 9.2,
      floors: 2,
      floorHeight: 3.35,
      plinthHeight: 0.52,
      roofOverhang: 0.9,
      upperSetback: 0.35,
    },
    entrance: {
      x: 0.0,
      doorWidth: 1.85,
      doorHeight: 2.65,
      hingeSide: 'left',
      openAngleDeg: 102,
      porchWidth: 5.2,
      porchDepth: 2.75,
      stepsCount: 3,
      hasCanopy: true,
      hasPergola: true,
      hasSidelight: true,
    },
    balconies: [
      { x: -4.4, floor: 1, width: 5.4, depth: 1.5 },
      { x: 4.5, floor: 1, width: 5.2, depth: 1.5 },
    ],
    louverScreens: [
      { x: -6.7, floor: 1, width: 1.5, height: 3.0 },
      { x: 6.7, floor: 1, width: 1.5, height: 3.0 },
    ],
    upperWindows: [
      { x: -4.4, width: 4.1, height: 2.2 },
      { x: 4.5, width: 3.9, height: 2.2 },
    ],
    groundWindows: [
      { x: -5.1, width: 3.6, height: 2.35 },
      { x: 5.1, width: 3.6, height: 2.35 },
    ],
    hasDoubleHeightAtrium: true,
    hasWaterFeature: false,
    treePositions: [
      [-10.4, -2.0, 1.38],
      [10.4, -1.6, 1.32],
      [-9.8, 6.2, 1.1],
      [9.8, 6.0, 1.08],
      [-6.8, -6.5, 1.25],
      [6.8, -6.5, 1.2],
    ],
    shrubPositions: [
      [-6.6, 5.45, 0.65],
      [-5.2, 5.45, 0.52],
      [-3.8, 5.45, 0.48],
      [3.8, 5.45, 0.5],
      [5.2, 5.45, 0.62],
      [6.6, 5.45, 0.54],
      [-8.5, 1.8, 0.62],
      [8.5, 1.8, 0.62],
    ],
    bollards: [
      [-1.95, 7.6],
      [1.95, 7.6],
      [-1.95, 11.4],
      [1.95, 11.4],
    ],
    camera: {
      overview: {
        position: [19.4, 9.8, 22.8],
        mobilePosition: [24.0, 12.2, 28.5],
        target: [0, 3.2, 0.6],
        limits: { minDistance: 8.5, maxDistance: 44, minPolarAngle: Math.PI * 0.14, maxPolarAngle: Math.PI * 0.47 },
      },
      entrance: {
        position: [1.7, 2.15, 10.6],
        mobilePosition: [1.85, 2.35, 12.0],
        target: [0.0, 1.88, 4.6],
        limits: { minDistance: 3.0, maxDistance: 11.5, minPolarAngle: Math.PI * 0.28, maxPolarAngle: Math.PI * 0.48 },
      },
    },
  },

  [HOME_TYPES.VILLA]: {
    homeType: HOME_TYPES.VILLA,
    architectureStyle: 'Luxury Courtyard Villa',
    buildingLabel: 'Luxury Villa',
    welcomeMessage: 'Step onto the stone terrace of a private sanctuary shaped in plaster, walnut, and light.',
    modelPath: null,
    footprint: {
      width: 18.6,
      depth: 10.0,
      floors: 2,
      floorHeight: 3.45,
      plinthHeight: 0.56,
      roofOverhang: 1.15,
      upperSetback: 0.65,
    },
    entrance: {
      x: 0.0,
      doorWidth: 2.05,
      doorHeight: 2.78,
      hingeSide: 'left',
      openAngleDeg: 104,
      porchWidth: 5.8,
      porchDepth: 3.1,
      stepsCount: 3,
      hasCanopy: true,
      hasPergola: true,
      hasSidelight: true,
    },
    balconies: [
      { x: -5.4, floor: 1, width: 6.2, depth: 1.7 },
      { x: 5.4, floor: 1, width: 6.2, depth: 1.7 },
    ],
    louverScreens: [
      { x: -8.1, floor: 1, width: 1.8, height: 3.1 },
      { x: 8.1, floor: 1, width: 1.8, height: 3.1 },
    ],
    upperWindows: [
      { x: -5.4, width: 4.8, height: 2.3 },
      { x: 5.4, width: 4.8, height: 2.3 },
    ],
    groundWindows: [
      { x: -6.1, width: 4.3, height: 2.5 },
      { x: 6.1, width: 4.3, height: 2.5 },
    ],
    hasDoubleHeightAtrium: true,
    hasWaterFeature: true,
    treePositions: [
      [-12.2, -1.8, 1.5],
      [12.2, -1.5, 1.45],
      [-11.2, 6.8, 1.18],
      [11.4, 6.6, 1.2],
      [-8.5, -7.2, 1.35],
      [8.5, -7.2, 1.3],
    ],
    shrubPositions: [
      [-8.0, 5.95, 0.72],
      [-6.5, 5.95, 0.56],
      [-5.1, 5.95, 0.62],
      [5.1, 5.95, 0.58],
      [6.5, 5.95, 0.68],
      [8.0, 5.95, 0.54],
      [-9.8, 2.2, 0.66],
      [9.8, 2.2, 0.66],
    ],
    bollards: [
      [-2.2, 8.2],
      [2.2, 8.2],
      [-2.2, 12.2],
      [2.2, 12.2],
    ],
    camera: {
      overview: {
        position: [22.2, 10.6, 25.4],
        mobilePosition: [27.5, 13.4, 31.8],
        target: [0, 3.25, 0.9],
        limits: { minDistance: 9.5, maxDistance: 48, minPolarAngle: Math.PI * 0.14, maxPolarAngle: Math.PI * 0.47 },
      },
      entrance: {
        position: [1.85, 2.2, 11.4],
        mobilePosition: [2.05, 2.45, 12.9],
        target: [0.0, 1.95, 5.0],
        limits: { minDistance: 3.2, maxDistance: 12.5, minPolarAngle: Math.PI * 0.28, maxPolarAngle: Math.PI * 0.48 },
      },
    },
  },
})

export function getExteriorConfig(homeType, layoutId = null) {
  const layout =
    getHomeLayoutById(layoutId) ||
    getHomeLayoutByType(homeType) ||
    getHomeLayoutByType(HOME_TYPES.BHK_2)
  const resolvedType = layout?.homeType || HOME_TYPES.BHK_2
  const config = EXTERIOR_CONFIGS[resolvedType] || EXTERIOR_CONFIGS[HOME_TYPES.BHK_2]
  const ent = config.camera.entrance
  // Gentle cinematic push-in once the front door opens toward the lit foyer
  const doorOpenPreset = {
    position: [ent.position[0] * 0.55, ent.position[1] - 0.12, ent.position[2] - 0.95],
    mobilePosition: [
      ent.mobilePosition[0] * 0.62,
      ent.mobilePosition[1] - 0.1,
      ent.mobilePosition[2] - 0.85,
    ],
    target: [ent.target[0], ent.target[1], ent.target[2] - 1.1],
    limits: ent.limits,
  }
  return {
    ...config,
    camera: {
      ...config.camera,
      doorOpen: doorOpenPreset,
    },
    layout,
  }
}

export function getResponsiveExteriorCamera(preset) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
  return isMobile && preset?.mobilePosition ? preset.mobilePosition : preset?.position
}
