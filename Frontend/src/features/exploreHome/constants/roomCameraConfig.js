/**
 * Centralized camera positions, targets, and OrbitControls limits for
 * the AUREVA Explore Home overview and each of the 4 rooms.
 * Coordinates match the exact Step 4 houseLayout.js world bounds (1 unit = 1m).
 */

export const ROOM_NAV_ORDER = Object.freeze([
  'living-room',
  'bedroom',
  'dining-room',
  'workspace',
])

export const ROOM_CAMERA_CONFIG = Object.freeze({
  overview: {
    id: 'overview',
    label: 'House Overview',
    shortLabel: 'Overview',
    position: [14.8, 12.6, 17.4],
    mobilePosition: [18.5, 16.5, 22.8],
    target: [0, 0.85, 0.1],
    limits: {
      minDistance: 6.0,
      maxDistance: 36.0,
      minPolarAngle: Math.PI * 0.14,
      maxPolarAngle: Math.PI * 0.45,
      minAzimuthAngle: -Infinity,
      maxAzimuthAngle: Infinity,
    },
  },
  'living-room': {
    id: 'living-room',
    label: 'Living Room',
    shortLabel: 'Living Room',
    position: [-0.35, 3.85, 7.85],
    mobilePosition: [0.35, 4.4, 8.95],
    target: [-3.75, 0.75, 2.35],
    limits: {
      minDistance: 2.8,
      maxDistance: 12.5,
      minPolarAngle: Math.PI * 0.16,
      maxPolarAngle: Math.PI * 0.46,
      minAzimuthAngle: -Math.PI * 0.25,
      maxAzimuthAngle: Math.PI * 0.55,
    },
  },
  bedroom: {
    id: 'bedroom',
    label: 'Bedroom',
    shortLabel: 'Bedroom',
    position: [0.35, 5.05, 1.55],
    mobilePosition: [1.1, 5.75, 2.35],
    target: [-3.85, 0.7, -3.55],
    limits: {
      minDistance: 3.0,
      maxDistance: 13.0,
      minPolarAngle: Math.PI * 0.14,
      maxPolarAngle: Math.PI * 0.42,
      minAzimuthAngle: -Math.PI * 0.15,
      maxAzimuthAngle: Math.PI * 0.6,
    },
  },
  'dining-room': {
    id: 'dining-room',
    label: 'Dining Room',
    shortLabel: 'Dining Room',
    position: [7.95, 3.85, 7.55],
    mobilePosition: [8.85, 4.5, 8.65],
    target: [3.35, 0.9, 2.75],
    limits: {
      minDistance: 2.8,
      maxDistance: 12.5,
      minPolarAngle: Math.PI * 0.16,
      maxPolarAngle: Math.PI * 0.46,
      minAzimuthAngle: -Math.PI * 0.12,
      maxAzimuthAngle: Math.PI * 0.65,
    },
  },
  workspace: {
    id: 'workspace',
    label: 'Workspace',
    shortLabel: 'Workspace',
    position: [6.45, 4.95, 1.75],
    mobilePosition: [7.15, 5.7, 2.55],
    target: [3.45, 0.75, -3.45],
    limits: {
      minDistance: 3.0,
      maxDistance: 13.0,
      minPolarAngle: Math.PI * 0.14,
      maxPolarAngle: Math.PI * 0.42,
      minAzimuthAngle: -Math.PI * 0.35,
      maxAzimuthAngle: Math.PI * 0.45,
    },
  },
})

export function getResponsiveCameraPosition(preset) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
  return isMobile && preset.mobilePosition ? preset.mobilePosition : preset.position
}
