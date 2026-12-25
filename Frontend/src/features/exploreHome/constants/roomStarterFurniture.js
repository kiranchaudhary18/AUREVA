/**
 * Pure room starter furniture presets & compatible store swap catalogs
 * using 100% real AUREVA product IDs from `src/data/products.js`.
 */

export const ENV_FURNITURE_STORAGE_KEY = 'aureva_env_furniture_state'

export const STORE_COLOR_HEX = Object.freeze({
  Beige: '#DFCBB2',
  Brown: '#6E4C36',
  White: '#F4F0E8',
  Black: '#29251F',
  Grey: '#8D8880',
  'Natural Wood': '#A8815B',
})

export const SLOT_SWAP_OPTIONS = Object.freeze({
  sofa: ['arlo-lounge-sofa', 'cove-outdoor-sofa'],
  'coffee-table': ['nordic-oak-coffee-table', 'terra-console-table', 'siena-travertine-console'],
  chair: ['milo-lounge-chair', 'haven-accent-chair', 'vera-dining-chair', 'luna-dining-chair'],
  lamp: ['aura-floor-lamp', 'luna-table-lamp'],
  bed: ['solace-king-bed'],
  nightstand: ['kova-nightstand', 'haven-bedside-table'],
  wardrobe: ['camden-wardrobe', 'elara-sideboard'],
  'dining-table': ['forma-dining-table', 'nordic-oak-coffee-table'],
  'dining-chair': ['vera-dining-chair', 'luna-dining-chair', 'haven-accent-chair', 'milo-lounge-chair'],
  sideboard: ['elara-sideboard', 'siena-travertine-console', 'terra-console-table'],
  desk: ['atlas-office-desk', 'forma-dining-table'],
  bookshelf: ['oslo-bookshelf', 'camden-wardrobe', 'elara-sideboard'],
})

export const OPENABLE_FURNITURE_META = Object.freeze({
  'camden-wardrobe': { actionLabel: 'Open Almari Doors', closeLabel: 'Close Almari Doors', type: 'doors' },
  'elara-sideboard': { actionLabel: 'Open Cabinet Doors', closeLabel: 'Close Cabinet Doors', type: 'doors' },
  'kova-nightstand': { actionLabel: 'Slide Drawer Open', closeLabel: 'Close Drawer', type: 'drawer' },
  'haven-bedside-table': { actionLabel: 'Slide Drawer Open', closeLabel: 'Close Drawer', type: 'drawer' },
  'atlas-office-desk': { actionLabel: 'Open Desk Drawer', closeLabel: 'Close Desk Drawer', type: 'drawer' },
})

export const AVATAR_INTERACTION_META = Object.freeze({
  'solace-king-bed': { pose: 'lie', actionLabel: 'Lie Down & Test Bed', stopLabel: 'Get Off Bed' },
  'arlo-lounge-sofa': { pose: 'sit', actionLabel: 'Sit & Test Sofa', stopLabel: 'Stand Up' },
  'cove-outdoor-sofa': { pose: 'sit', actionLabel: 'Sit & Test Sofa', stopLabel: 'Stand Up' },
  'milo-lounge-chair': { pose: 'sit', actionLabel: 'Sit & Test Chair', stopLabel: 'Stand Up' },
  'haven-accent-chair': { pose: 'sit', actionLabel: 'Sit & Test Chair', stopLabel: 'Stand Up' },
  'vera-dining-chair': { pose: 'sit', actionLabel: 'Sit & Test Chair', stopLabel: 'Stand Up' },
  'luna-dining-chair': { pose: 'sit', actionLabel: 'Sit & Test Chair', stopLabel: 'Stand Up' },
})

export function getAvatarInteractionMeta(slug) {
  return AVATAR_INTERACTION_META[slug] || null
}

export function getOpenableMeta(slug) {
  return OPENABLE_FURNITURE_META[slug] || null
}

export function getSlotKey(roomId, slotId) {
  return `${roomId}::${slotId}`
}

export function resolveColorHex(colorName) {
  if (!colorName) return null
  return STORE_COLOR_HEX[colorName] || null
}

/**
 * Generates room-relative starter furniture placements scaled smoothly to stay
 * safely inside room walls for both compact 1BHK rooms and spacious Villas.
 */
export function getStarterFurnitureForRoom(room) {
  if (!room) return []
  const w = Number(room.width || 4.5)
  const d = Number(room.depth || 4.0)
  const scale = Math.min(1, Math.max(0.68, Math.min(w, d) / 4.4))
  const backZ = -d / 2 + 0.65 * scale + 0.25
  const rightX = w / 2 - 0.55 * scale - 0.25
  const leftX = -w / 2 + 0.65 * scale + 0.25

  switch (room.roomType) {
    case 'living-room':
      return [
        {
          slotId: 'main-sofa',
          slotRole: 'sofa',
          label: 'Main Sofa',
          defaultSlug: 'arlo-lounge-sofa',
          position: [0, 0, backZ + 0.15],
          rotationY: 0,
          scale: Math.min(scale, (w - 0.9) / 2.8),
        },
        {
          slotId: 'coffee-table',
          slotRole: 'coffee-table',
          label: 'Coffee Table',
          defaultSlug: 'nordic-oak-coffee-table',
          position: [0, 0, backZ + 1.38 * scale],
          rotationY: 0,
          scale,
        },
        ...(w >= 3.8
          ? [
              {
                slotId: 'accent-chair',
                slotRole: 'chair',
                label: 'Accent Chair',
                defaultSlug: 'milo-lounge-chair',
                position: [rightX - 0.35, 0, Math.min(d / 2 - 0.75, backZ + 1.55 * scale)],
                rotationY: -0.75,
                scale,
              },
            ]
          : []),
        {
          slotId: 'floor-lamp',
          slotRole: 'lamp',
          label: 'Floor Lamp',
          defaultSlug: 'aura-floor-lamp',
          position: [leftX, 0, backZ + 0.2],
          rotationY: 0.4,
          scale: Math.min(1, scale * 1.05),
        },
      ]

    case 'bedroom':
      return [
        {
          slotId: 'bed',
          slotRole: 'bed',
          label: 'Bed',
          defaultSlug: 'solace-king-bed',
          position: [0, 0, -d / 2 + 1.25 * scale + 0.2],
          rotationY: 0,
          scale: Math.min(scale, (w - 1.1) / 2.2),
        },
        {
          slotId: 'nightstand',
          slotRole: 'nightstand',
          label: 'Bedside Table',
          defaultSlug: 'kova-nightstand',
          position: [Math.min(w / 2 - 0.48, 1.25 * scale), 0, -d / 2 + 0.55],
          rotationY: 0,
          scale,
        },
        ...(w >= 3.4
          ? [
              {
                slotId: 'wardrobe',
                slotRole: 'wardrobe',
                label: 'Wardrobe',
                defaultSlug: 'camden-wardrobe',
                position: [rightX - 0.05, 0, Math.min(d / 2 - 1.1, 0.7)],
                rotationY: -Math.PI / 2,
                scale: Math.min(scale, 0.85),
              },
            ]
          : []),
      ]

    case 'dining-room':
      return [
        {
          slotId: 'dining-table',
          slotRole: 'dining-table',
          label: 'Dining Table',
          defaultSlug: 'forma-dining-table',
          position: [0, 0, 0.25],
          rotationY: 0,
          scale: Math.min(scale, (w - 1.0) / 2.4),
        },
        {
          slotId: 'dining-chair-1',
          slotRole: 'dining-chair',
          label: 'Dining Chair',
          defaultSlug: 'vera-dining-chair',
          position: [-0.55 * scale, 0, -0.5 * scale + 0.25],
          rotationY: 0,
          scale,
        },
        {
          slotId: 'dining-chair-2',
          slotRole: 'dining-chair',
          label: 'Dining Chair',
          defaultSlug: 'luna-dining-chair',
          position: [0.55 * scale, 0, -0.5 * scale + 0.25],
          rotationY: 0,
          scale,
        },
        ...(w >= 3.8
          ? [
              {
                slotId: 'sideboard',
                slotRole: 'sideboard',
                label: 'Sideboard',
                defaultSlug: 'elara-sideboard',
                position: [0, 0, -d / 2 + 0.48],
                rotationY: 0,
                scale: Math.min(scale, 0.88),
              },
            ]
          : []),
      ]

    case 'workspace':
    case 'study':
      return [
        {
          slotId: 'desk',
          slotRole: 'desk',
          label: 'Study Desk',
          defaultSlug: 'atlas-office-desk',
          position: [0, 0, backZ + 0.15],
          rotationY: 0,
          scale: Math.min(scale, (w - 0.9) / 2.0),
        },
        {
          slotId: 'desk-chair',
          slotRole: 'chair',
          label: 'Chair',
          defaultSlug: 'haven-accent-chair',
          position: [0, 0, backZ + 1.0 * scale],
          rotationY: Math.PI,
          scale: Math.min(0.92, scale),
        },
        ...(w >= 3.3
          ? [
              {
                slotId: 'bookshelf',
                slotRole: 'bookshelf',
                label: 'Bookshelf',
                defaultSlug: 'oslo-bookshelf',
                position: [rightX - 0.05, 0, Math.min(d / 2 - 0.95, 0.4)],
                rotationY: -Math.PI / 2,
                scale: Math.min(0.88, scale),
              },
            ]
          : []),
      ]

    case 'kitchen':
    case 'bathroom':
      return []

    default:
      // Custom / Other Space starter lounge vignette
      return [
        {
          slotId: 'main-chair',
          slotRole: 'chair',
          label: 'Lounge Chair',
          defaultSlug: 'milo-lounge-chair',
          position: [-0.65 * scale, 0, -0.15],
          rotationY: 0.45,
          scale,
        },
        {
          slotId: 'side-table',
          slotRole: 'coffee-table',
          label: 'Table',
          defaultSlug: 'nordic-oak-coffee-table',
          position: [0.55 * scale, 0, 0.25],
          rotationY: 0,
          scale: Math.min(0.82, scale),
        },
        {
          slotId: 'lamp',
          slotRole: 'lamp',
          label: 'Floor Lamp',
          defaultSlug: 'aura-floor-lamp',
          position: [-w / 2 + 0.65, 0, -d / 2 + 0.65],
          rotationY: 0.35,
          scale: Math.min(0.95, scale),
        },
      ]
  }
}
