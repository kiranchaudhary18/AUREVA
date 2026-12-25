/**
 * Pure Dream Home Collection summary, validation, versioned storage, and
 * cart-payload helpers (Step 15).
 * Zero JSX/Three imports so rules are directly unit-testable in Node/Vitest.
 */

export const DREAM_HOME_STORAGE_KEY = 'aureva_dream_home_collection'
export const DREAM_HOME_STORAGE_VERSION = 2

export function parseStoredDreamHomePayload(parsed) {
  if (Array.isArray(parsed)) return parsed
  if (parsed && typeof parsed === 'object' && Array.isArray(parsed.items)) {
    return parsed.items
  }
  return []
}

export function serializeDreamHomePayload(items) {
  return {
    version: DREAM_HOME_STORAGE_VERSION,
    savedAt: new Date().toISOString(),
    items: (Array.isArray(items) ? items : []).map((item) => ({
      productId: item.productId,
      productSlug: item.productSlug,
      roomId: item.roomId,
      selectedVariantId: item.selectedVariantId || null,
      selectedColor: item.selectedColor || '',
      selectedMaterial: item.selectedMaterial || '',
      quantity: Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1))),
      addedAt: item.addedAt,
    })),
  }
}

export function resolveItemPriceAndStock(product, item) {
  if (!product) {
    return { price: null, stock: 0, inStock: false, variant: null, variantMissing: false }
  }

  const variants = Array.isArray(product.variants) ? product.variants : []
  const requestedVariantId = item?.selectedVariantId
    ? String(item.selectedVariantId).trim()
    : null

  if (requestedVariantId) {
    const matched =
      variants.find((v) => String(v._id) === requestedVariantId) || null
    if (!matched) {
      return {
        price: Number(product.price || 0),
        stock: 0,
        inStock: false,
        variant: null,
        variantMissing: true,
      }
    }
    const price = Math.max(0, Number(product.price || 0) + Number(matched.priceDelta || 0))
    const stock = Math.max(0, Number(matched.stock ?? 0))
    return { price, stock, inStock: stock > 0, variant: matched, variantMissing: false }
  }

  const price = Math.max(0, Number(product.price || 0))
  const stock = Math.max(0, Number(product.stockCount ?? product.stock ?? 0))
  const inStock = Boolean(product.inStock !== false && stock > 0)
  return { price, stock, inStock, variant: null, variantMissing: false }
}

/**
 * Honestly distinguishes purchasable catalog options from non-purchasable
 * 3D visual approximations so checkout promises remain accurate.
 */
export function checkCustomizationPurchasability(item, product) {
  if (!product) {
    return { isPurchasableColor: true, isPurchasableVariant: true, notice: null }
  }

  const variants = Array.isArray(product.variants) ? product.variants : []
  if (item?.selectedVariantId) {
    const matched = variants.find((v) => String(v._id) === String(item.selectedVariantId))
    if (!matched) {
      return {
        isPurchasableColor: false,
        isPurchasableVariant: false,
        notice: 'Selected variant is no longer available. Please choose another option.',
      }
    }
  }

  const colors = Array.isArray(product.colorOptions) ? product.colorOptions : []
  if (item?.selectedColor && colors.length > 0) {
    const matchedColor = colors.find(
      (c) => String(c.name || '').trim().toLowerCase() === String(item.selectedColor).trim().toLowerCase(),
    )
    if (!matchedColor) {
      return {
        isPurchasableColor: false,
        isPurchasableVariant: true,
        notice: `3D colour "${item.selectedColor}" is a visual preview and not a purchasable option for this product.`,
      }
    }
  }

  return {
    isPurchasableColor: true,
    isPurchasableVariant: true,
    notice: null,
  }
}

export function groupDreamHomeByRoom(items = [], liveProducts = {}, roomMetaMap = {}, roomOrder = []) {
  const safeItems = Array.isArray(items) ? items : []
  const buckets = new Map()

  for (const item of safeItems) {
    const roomId = item.roomId || 'living-room'
    if (!buckets.has(roomId)) buckets.set(roomId, [])
    buckets.get(roomId).push(item)
  }

  const orderedIds = [
    ...roomOrder.filter((id) => buckets.has(id)),
    ...Array.from(buckets.keys()).filter((id) => !roomOrder.includes(id)),
  ]

  return orderedIds.map((roomId) => {
    const entries = buckets.get(roomId) || []
    let estimatedSubtotal = 0
    let totalQuantity = 0
    let pricedCount = 0
    let unpricedCount = 0
    let unavailableCount = 0

    for (const item of entries) {
      const qty = Math.max(1, Number(item.quantity) || 1)
      totalQuantity += qty
      const product = liveProducts[item.productSlug] || liveProducts[item.productId]
      if (!product) {
        unpricedCount += 1
        continue
      }
      const { price, inStock } = resolveItemPriceAndStock(product, item)
      if (!inStock) unavailableCount += 1
      estimatedSubtotal += price * qty
      pricedCount += 1
    }

    return {
      roomId,
      label: roomMetaMap[roomId]?.label || roomId,
      entries,
      itemCount: entries.length,
      totalQuantity,
      estimatedSubtotal,
      pricedCount,
      unpricedCount,
      unavailableCount,
      isComplete: unpricedCount === 0,
    }
  })
}

export function buildDreamHomeSummary(items = [], liveProducts = {}, roomMetaMap = {}, roomOrder = []) {
  const groups = groupDreamHomeByRoom(items, liveProducts, roomMetaMap, roomOrder)
  let totalProducts = 0
  let totalQuantity = 0
  let estimatedTotal = 0
  let pricedCount = 0
  let unpricedCount = 0
  let unavailableCount = 0

  for (const g of groups) {
    totalProducts += g.itemCount
    totalQuantity += g.totalQuantity
    estimatedTotal += g.estimatedSubtotal
    pricedCount += g.pricedCount
    unpricedCount += g.unpricedCount
    unavailableCount += g.unavailableCount
  }

  return {
    roomCount: groups.length,
    totalProducts,
    totalQuantity,
    estimatedTotal,
    pricedCount,
    unpricedCount,
    unavailableCount,
    isComplete: unpricedCount === 0,
    groups,
  }
}

/**
 * Strips prices, totals, discounts, room labels, and 3D placement coordinates.
 * Sends ONLY trusted lookup identifiers, variant info, and quantity.
 */
export function buildBulkAddPayload(items = [], liveProducts = {}) {
  const safe = Array.isArray(items) ? items : []
  const payload = []
  const invalid = []

  for (const item of safe) {
    const product = liveProducts[item.productSlug] || liveProducts[item.productId]
    const productId = product?.mongoId || item.productId || ''
    if (!productId) {
      invalid.push({
        name: item.productSlug || 'Product',
        reason: 'Product could not be resolved in the catalog.',
      })
      continue
    }

    payload.push({
      productId: String(productId),
      slug: String(item.productSlug || ''),
      name: String(product?.name || item.productSlug || 'Product'),
      variantId: item.selectedVariantId ? String(item.selectedVariantId) : null,
      selectedColor: String(item.selectedColor || '').trim(),
      selectedMaterial: String(item.selectedMaterial || '').trim(),
      quantity: Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1))),
    })
  }

  return { payload, invalid }
}
