/**
 * Centralized 3D material customization mapping for AUREVA Explore Home (Step 10).
 *
 * Strictly maps real MongoDB `availableColors` values (Beige, Grey, Brown, Natural Wood,
 * White, Black) to realistic PBR properties ONLY on the intended surface slot —
 * never recoloring brass hardware, glass panes, ceramics, books, or plants.
 *
 * `gltfSlotNames` prepares future drop-in GLB/GLTF models for targeted slot tinting.
 */

export const PBR_COLOR_PROFILES = Object.freeze({
  Beige: { color: '#E4D5C2', roughness: 0.9, metalness: 0.02 },
  Grey: { color: '#8F8A82', roughness: 0.88, metalness: 0.03 },
  Brown: { color: '#684B38', roughness: 0.56, metalness: 0.05 },
  'Natural Wood': { color: '#A47C59', roughness: 0.58, metalness: 0.04 },
  White: { color: '#F5F2EC', roughness: 0.84, metalness: 0.02 },
  Black: { color: '#29251F', roughness: 0.45, metalness: 0.22 },
})

export const FURNITURE_MATERIAL_CONFIG = Object.freeze({
  'arlo-lounge-sofa': {
    targetSlot: 'upholstery',
    gltfSlotNames: ['upholstery', 'fabric', 'cushion', 'sofa_body'],
    surfaceLabel: 'Upholstery Fabric',
  },
  'nordic-oak-coffee-table': {
    targetSlot: 'woodTop',
    gltfSlotNames: ['tabletop', 'wood_top', 'oak'],
    surfaceLabel: 'Tabletop Finish',
    overrides: {
      White: { color: '#ECE8DF', roughness: 0.65, metalness: 0.02 },
    },
  },
  'haven-accent-chair': {
    targetSlot: 'upholstery',
    gltfSlotNames: ['seat', 'upholstery', 'backrest'],
    surfaceLabel: 'Seat & Backrest Finish',
  },
  'milo-lounge-chair': {
    targetSlot: 'upholstery',
    gltfSlotNames: ['boucle', 'upholstery', 'shell'],
    surfaceLabel: 'Bouclé Upholstery',
  },
  'aura-floor-lamp': {
    targetSlot: 'frame',
    gltfSlotNames: ['stem', 'base', 'metal_frame'],
    surfaceLabel: 'Lamp Frame Finish',
    overrides: {
      Black: { color: '#29251F', roughness: 0.38, metalness: 0.55 },
      Grey: { color: '#858079', roughness: 0.36, metalness: 0.58 },
      White: { color: '#EFECE6', roughness: 0.42, metalness: 0.35 },
    },
  },
  'terra-console-table': {
    targetSlot: 'stone',
    gltfSlotNames: ['stone_top', 'travertine', 'console_top'],
    surfaceLabel: 'Travertine Finish',
  },
  'solace-king-bed': {
    targetSlot: 'frame',
    gltfSlotNames: ['bed_frame', 'headboard', 'upholstery'],
    surfaceLabel: 'Bed & Headboard Finish',
  },
  'kova-nightstand': {
    targetSlot: 'body',
    gltfSlotNames: ['cabinet_body', 'wood_body'],
    surfaceLabel: 'Timber Finish',
  },
  'haven-bedside-table': {
    targetSlot: 'body',
    gltfSlotNames: ['cabinet_body', 'wood_body'],
    surfaceLabel: 'Timber Finish',
  },
  'luna-table-lamp': {
    targetSlot: 'base',
    gltfSlotNames: ['lamp_base', 'stone_base'],
    surfaceLabel: 'Stone Base Finish',
  },
  'camden-wardrobe': {
    targetSlot: 'body',
    gltfSlotNames: ['doors', 'wardrobe_body'],
    surfaceLabel: 'Door & Finish',
  },
  'forma-dining-table': {
    targetSlot: 'woodTop',
    gltfSlotNames: ['tabletop', 'dining_top', 'wood'],
    surfaceLabel: 'Walnut Finish',
  },
  'vera-dining-chair': {
    targetSlot: 'upholstery',
    gltfSlotNames: ['seat_pad', 'upholstery'],
    surfaceLabel: 'Seat Upholstery',
  },
  'luna-dining-chair': {
    targetSlot: 'upholstery',
    gltfSlotNames: ['seat_pad', 'upholstery'],
    surfaceLabel: 'Seat Upholstery',
  },
  'elara-sideboard': {
    targetSlot: 'body',
    gltfSlotNames: ['sideboard_body', 'fluted_doors'],
    surfaceLabel: 'Cabinet Finish',
  },
  'siena-travertine-console': {
    targetSlot: 'stone',
    gltfSlotNames: ['travertine', 'console_body'],
    surfaceLabel: 'Travertine Stone',
  },
  'siena-wall-mirror': {
    targetSlot: 'rim',
    gltfSlotNames: ['mirror_frame', 'rim'],
    surfaceLabel: 'Frame Finish',
    overrides: {
      Black: { color: '#29251F', roughness: 0.36, metalness: 0.6 },
      Brown: { color: '#684B38', roughness: 0.42, metalness: 0.45 },
    },
  },
  'atlas-office-desk': {
    targetSlot: 'woodTop',
    gltfSlotNames: ['desktop', 'desk_top'],
    surfaceLabel: 'Desktop Finish',
    overrides: {
      Black: { color: '#29251F', roughness: 0.48, metalness: 0.25 },
      Grey: { color: '#847F77', roughness: 0.52, metalness: 0.2 },
    },
  },
  'oslo-bookshelf': {
    targetSlot: 'body',
    gltfSlotNames: ['shelves', 'shelf_board'],
    surfaceLabel: 'Shelf Finish',
  },
})

/**
 * Resolves the PBR material override for a given product slug and selected color name.
 * Returns `null` when no customization is active (keeps shared default material intact).
 */
export function resolveFurnitureMaterialOverride(productSlug, selectedColor) {
  if (!productSlug || !selectedColor) return null
  const cfg = FURNITURE_MATERIAL_CONFIG[productSlug]
  if (!cfg) return null

  const normalizedColor = String(selectedColor).trim()
  const override =
    cfg.overrides?.[normalizedColor] || PBR_COLOR_PROFILES[normalizedColor] || null
  if (!override) return null

  return {
    ...override,
    targetSlot: cfg.targetSlot,
    gltfSlotNames: cfg.gltfSlotNames || [],
    surfaceLabel: cfg.surfaceLabel || 'Finish',
  }
}
