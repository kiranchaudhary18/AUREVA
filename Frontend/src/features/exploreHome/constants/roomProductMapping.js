import { FURNITURE_ASSETS } from './furnitureAssets.js'

/**
 * Maps virtual home rooms to real AUREVA MongoDB product category slugs
 * and ranks live products strictly against verified database fields (Step 12).
 *
 * Pure JS module (zero JSX/React imports) for direct Node/Vitest validation.
 */

export const ROOM_PRODUCT_CATEGORIES = Object.freeze({
  'living-room': {
    roomId: 'living-room',
    label: 'Living Room',
    categorySlug: 'living',
    subtitle: 'Sofas, coffee tables, consoles, and accent seating.',
  },
  bedroom: {
    roomId: 'bedroom',
    label: 'Bedroom',
    categorySlug: 'bedroom',
    subtitle: 'Beds, wardrobes, nightstands, and serene bedroom storage.',
  },
  'dining-room': {
    roomId: 'dining-room',
    label: 'Dining Room',
    categorySlug: 'dining',
    subtitle: 'Dining tables, sculpted chairs, and sideboard storage.',
  },
  workspace: {
    roomId: 'workspace',
    label: 'Home Office',
    categorySlug: 'office',
    subtitle: 'Work desks, shelving, and focused studio essentials.',
  },
  balcony: {
    roomId: 'balcony',
    label: 'Balcony & Outdoor',
    categorySlug: 'outdoor',
    subtitle: 'Outdoor seating and weather-ready pieces.',
  },
})

const PREF_COLOR_TO_DB_TOKENS = {
  'warm-beige': ['beige', 'cream'],
  'walnut-brown': ['brown', 'walnut'],
  'natural-wood': ['natural wood', 'oak'],
  'white-cream': ['white', 'cream'],
  'dark-bold': ['black', 'grey', 'gray', 'charcoal'],
}

export function getBudgetCeiling(budgetRange) {
  switch (budgetRange) {
    case 'under-25k':
      return 25000
    case '25k-50k':
      return 50000
    case '50k-100k':
      return 100000
    case '100k-200k':
      return 200000
    default:
      return null
  }
}

export function getRoomProductCategory(roomId) {
  if (!roomId) return ROOM_PRODUCT_CATEGORIES['living-room']
  return (
    ROOM_PRODUCT_CATEGORIES[roomId] || ROOM_PRODUCT_CATEGORIES['living-room']
  )
}

export function findAssetForProductSlug(slug) {
  if (!slug) return null
  return FURNITURE_ASSETS.find((a) => a.productSlug === slug) || null
}

/**
 * Ranks real MongoDB products for the active room using consultation preferences
 * (budget ceiling, preferred colours, stock status). Never modifies prices or invents items.
 */
export function rankProductsByPreferences(
  products = [],
  preferences = {},
  roomId = 'living-room',
) {
  const roomMeta = getRoomProductCategory(roomId)
  const list = Array.isArray(products) ? products.filter(Boolean) : []
  const ceiling = getBudgetCeiling(preferences?.budgetRange)
  const colorKeys = (preferences?.colorPreferences || []).filter(
    (c) => c && c !== 'explore',
  )

  const scored = list.map((product) => {
    let score = 0
    const reasons = []

    const inStock = Boolean(product.inStock && Number(product.stockCount ?? 0) > 0)
    if (inStock) score += 20
    else score -= 40

    const price = Number(product.price || 0)
    let matchesBudget = true
    if (ceiling) {
      if (price <= ceiling) {
        score += 18
        reasons.push(`Within ₹${ceiling.toLocaleString('en-IN')} budget`)
      } else {
        matchesBudget = false
        score -= 10
      }
    }

    let matchesColor = true
    if (colorKeys.length > 0) {
      const prodColors = (product.colorOptions || product.colors || []).map((c) =>
        String(typeof c === 'string' ? c : c.name || '').toLowerCase(),
      )
      const hit = colorKeys.find((key) => {
        const tokens = PREF_COLOR_TO_DB_TOKENS[key] || []
        return tokens.some((tok) => prodColors.some((pc) => pc.includes(tok)))
      })
      if (hit) {
        score += 15
        reasons.push('Matches preferred colour')
      } else {
        matchesColor = false
      }
    }

    const isExactMatch = inStock && matchesBudget && matchesColor
    const linkedAsset = findAssetForProductSlug(product.slug)

    return {
      product,
      score,
      isExactMatch,
      matchReasons: reasons,
      linkedAsset,
    }
  })

  scored.sort((a, b) => b.score - a.score)

  const exactMatchCount = scored.filter((item) => item.isExactMatch).length
  const hasFilters = Boolean(ceiling || colorKeys.length > 0)
  const usedFallbackAlternatives = hasFilters && exactMatchCount === 0 && scored.length > 0

  let consultantNote = `Showing available AUREVA pieces curated for your ${roomMeta.label}.`
  if (usedFallbackAlternatives) {
    consultantNote =
      'No exact match met all your colour/budget filters — showing the closest available AUREVA alternatives below.'
  } else if (exactMatchCount > 0 && hasFilters) {
    consultantNote = `Aapki preferences ke according maine ${roomMeta.label} ke liye ${exactMatchCount} matching AUREVA piece${exactMatchCount === 1 ? '' : 's'} select kiye hain.`
  }

  return {
    items: scored,
    exactMatchCount,
    usedFallbackAlternatives,
    consultantNote,
  }
}
