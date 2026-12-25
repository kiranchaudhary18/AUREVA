import { FURNITURE_MATERIAL_CONFIG } from './furnitureMaterialConfig.js'

/**
 * Pure customization state, validation, and comparison helpers (Step 14).
 * Zero JSX/Three imports so rules are directly testable in Node/Vitest.
 */

export const CUSTOMIZATION_STORAGE_KEY = 'aureva_furniture_customizations'

export function buildCustomizationEntry({
  furnitureId,
  productSlug,
  selectedColor = '',
  selectedMaterial = '',
  selectedVariantId = null,
  originalColor = '',
  originalMaterial = '',
}) {
  return {
    furnitureId,
    productSlug,
    selectedColor: String(selectedColor || '').trim(),
    selectedMaterial: String(selectedMaterial || '').trim(),
    selectedVariantId: selectedVariantId || null,
    originalColor: String(originalColor || '').trim(),
    originalMaterial: String(originalMaterial || '').trim(),
    updatedAt: new Date().toISOString(),
  }
}

export function sanitizeCustomizations(raw) {
  if (!raw || typeof raw !== 'object') return {}
  const clean = {}
  for (const [fid, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== 'object') continue
    if (typeof fid !== 'string' || !fid.trim()) continue
    clean[fid] = {
      furnitureId: fid,
      productSlug: typeof entry.productSlug === 'string' ? entry.productSlug : '',
      selectedColor:
        typeof entry.selectedColor === 'string' ? entry.selectedColor.slice(0, 60) : '',
      selectedMaterial:
        typeof entry.selectedMaterial === 'string'
          ? entry.selectedMaterial.slice(0, 100)
          : '',
      selectedVariantId:
        typeof entry.selectedVariantId === 'string' ? entry.selectedVariantId : null,
      originalColor:
        typeof entry.originalColor === 'string' ? entry.originalColor.slice(0, 60) : '',
      originalMaterial:
        typeof entry.originalMaterial === 'string'
          ? entry.originalMaterial.slice(0, 100)
          : '',
      updatedAt:
        typeof entry.updatedAt === 'string' ? entry.updatedAt : new Date().toISOString(),
    }
  }
  return clean
}

/**
 * Inspects actual product data + 3D material config to report genuinely supported
 * customization capabilities honestly (never inventing unsupported finishes/sizes).
 */
export function getSupportedCustomizationCapabilities(product) {
  if (!product) {
    return {
      supportsColor: false,
      supportsVariants: false,
      surfaceLabel: null,
      isVisualApproximation: true,
      unsupportedNotice: null,
    }
  }

  const matCfg = FURNITURE_MATERIAL_CONFIG[product.slug] || null
  const colorCount = Array.isArray(product.colorOptions) ? product.colorOptions.length : 0
  const variantCount = Array.isArray(product.variants) ? product.variants.length : 0

  return {
    supportsColor: colorCount > 0,
    supportsVariants: variantCount > 0,
    surfaceLabel: matCfg?.surfaceLabel || null,
    isVisualApproximation: true,
    unsupportedNotice: !matCfg
      ? 'This product does not yet have a mapped 3D material surface; color changes update your selection and product gallery only.'
      : variantCount === 0
        ? 'Live 3D finish preview uses calibrated color approximation; no separate size/fabric SKU variants are defined for this product in the catalog.'
        : null,
  }
}

/**
 * Normalizes 2–3 real products into side-by-side comparison attributes
 * strictly from verified MongoDB fields (never fabricates dimensions/prices).
 */
export function buildProductComparisonRows(products = []) {
  const safe = (Array.isArray(products) ? products : []).filter(Boolean).slice(0, 3)
  return safe.map((p) => ({
    id: p.mongoId || p.slug,
    slug: p.slug,
    name: p.name,
    image: p.image || '',
    price: Number(p.price || 0),
    category: p.category || 'Furniture',
    material: p.material || 'Not specified',
    dimensions: p.dimensions || 'Not specified',
    colors:
      Array.isArray(p.colorOptions) && p.colorOptions.length > 0
        ? p.colorOptions.map((c) => c.name).join(', ')
        : 'Standard',
    availability: p.inStock
      ? Number(p.stockCount ?? 0) <= 3
        ? `Only ${p.stockCount} left`
        : 'In Stock'
      : 'Out of Stock',
  }))
}
