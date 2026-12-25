/**
 * Single source of truth for the AUREVA 4-room dollhouse floorplan.
 * Uses consistent world-space coordinates (1 unit = 1m, Y = 0 is top of floor slab).
 * Every furniture placement zone is pre-defined here for Step 5+ real product mapping.
 */

export const ROOM_LAYOUTS = Object.freeze({
  'living-room': {
    id: 'living-room',
    label: 'LIVING ROOM',
    center: [-3.5, 0, 2.7], // X: -7..0, Z: -0.2..5.6
    size: [7.0, 5.8],
    floorTone: 'oak',
    labelPosition: [-3.5, 3.25, 2.55],
    placementZones: {
      sofa: { position: [-3.55, 0, 1.35], size: [2.9, 0.98], rotation: [0, 0, 0] },
      coffeeTable: { position: [-3.55, 0, 2.95], size: [1.45, 0.82], rotation: [0, 0, 0] },
      accentChair: { position: [-5.55, 0, 2.85], size: [0.9, 0.9], rotation: [0, Math.PI * 0.34, 0] },
      floorLamp: { position: [-1.75, 0, 1.35], size: [0.55, 0.55], rotation: [0, 0, 0] },
      mediaWall: { position: [-3.55, 0, 4.95], size: [2.6, 0.48], rotation: [0, Math.PI, 0] },
    },
  },
  'dining-room': {
    id: 'dining-room',
    label: 'DINING ROOM',
    center: [3.5, 0, 2.7], // X: 0..7, Z: -0.2..5.6
    size: [7.0, 5.8],
    floorTone: 'stone',
    labelPosition: [3.5, 3.25, 2.55],
    placementZones: {
      diningTable: { position: [3.35, 0, 2.85], size: [2.4, 1.05], rotation: [0, 0, 0] },
      chairNorthLeft: { position: [2.75, 0, 1.95], size: [0.55, 0.55], rotation: [0, 0, 0] },
      chairNorthRight: { position: [3.95, 0, 1.95], size: [0.55, 0.55], rotation: [0, 0, 0] },
      chairSouthLeft: { position: [2.75, 0, 3.75], size: [0.55, 0.55], rotation: [0, Math.PI, 0] },
      chairSouthRight: { position: [3.95, 0, 3.75], size: [0.55, 0.55], rotation: [0, Math.PI, 0] },
      sideboard: { position: [6.22, 0, 2.8], size: [0.55, 2.1], rotation: [0, -Math.PI / 2, 0] },
      pendantAnchor: { position: [3.35, 2.35, 2.85], size: [1.5, 0.25], rotation: [0, 0, 0] },
    },
  },
  bedroom: {
    id: 'bedroom',
    label: 'BEDROOM',
    center: [-3.5, 0, -2.9], // X: -7..0, Z: -5.6..-0.2
    size: [7.0, 5.4],
    floorTone: 'oak',
    labelPosition: [-3.5, 3.25, -2.9],
    placementZones: {
      bed: { position: [-3.75, 0, -4.15], size: [2.15, 2.25], rotation: [0, 0, 0] },
      nightstandLeft: { position: [-5.2, 0, -4.8], size: [0.58, 0.48], rotation: [0, 0, 0] },
      nightstandRight: { position: [-2.3, 0, -4.8], size: [0.58, 0.48], rotation: [0, 0, 0] },
      wardrobe: { position: [-6.35, 0, -2.25], size: [0.65, 2.2], rotation: [0, Math.PI / 2, 0] },
    },
  },
  workspace: {
    id: 'workspace',
    label: 'WORKSPACE',
    center: [3.5, 0, -2.9], // X: 0..7, Z: -5.6..-0.2
    size: [7.0, 5.4],
    floorTone: 'walnut',
    labelPosition: [3.5, 3.25, -2.9],
    placementZones: {
      desk: { position: [3.65, 0, -4.55], size: [2.05, 0.85], rotation: [0, 0, 0] },
      officeChair: { position: [3.65, 0, -3.55], size: [0.72, 0.72], rotation: [0, Math.PI, 0] },
      bookshelf: { position: [6.38, 0, -2.55], size: [0.46, 2.0], rotation: [0, -Math.PI / 2, 0] },
      storage: { position: [1.55, 0, -4.88], size: [1.45, 0.52], rotation: [0, 0, 0] },
    },
  },
})

export const ROOM_ORDER = Object.freeze([
  'living-room',
  'dining-room',
  'bedroom',
  'workspace',
])
