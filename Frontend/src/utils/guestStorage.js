/**
 * Persistent guest shopping storage utilities using localStorage.
 *
 * Keys:
 *   - aureva_guest_cart:     { items: [{ productId, slug, quantity, selectedColor, selectedMaterial }] }
 *   - aureva_guest_wishlist: { items: [{ productId, slug }] }
 *
 * Security rule: Never stores prices, discounts, payment statuses, or JWT tokens.
 * Backwards compatible: transparently reads legacy `aureva_cart_items` / `aureva_wishlist_ids`
 * once if the new canonical keys are empty.
 */

export const GUEST_CART_KEY = 'aureva_guest_cart'
export const GUEST_WISHLIST_KEY = 'aureva_guest_wishlist'

const GUEST_CART_BACKUP_KEY = 'aureva_guest_cart_backup'
const GUEST_WISHLIST_BACKUP_KEY = 'aureva_guest_wishlist_backup'

const LEGACY_CART_KEY = 'aureva_cart_items'
const LEGACY_WISHLIST_KEY = 'aureva_wishlist_ids'

function safeReadJSON(key) {
  try {
    if (typeof window === 'undefined') return null
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function safeWriteJSON(key, value) {
  try {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota/privacy restrictions
  }
}

function safeRemove(key) {
  try {
    if (typeof window === 'undefined') return
    window.localStorage.removeItem(key)
  } catch {
    // Ignore storage errors
  }
}

export function sanitizeGuestCartItems(rawItems) {
  if (!Array.isArray(rawItems)) return []
  const cleaned = []
  for (const item of rawItems) {
    if (!item || typeof item !== 'object') continue
    const productId = String(item.productId || item.mongoId || item.id || '').trim()
    const slug = String(item.slug || (!/^[a-fA-F0-9]{24}$/.test(productId) ? productId : '')).trim().toLowerCase()
    if (!productId && !slug) continue
    cleaned.push({
      productId,
      slug,
      quantity: Math.max(1, Math.min(99, Math.floor(Number(item.quantity) || 1))),
      selectedColor: String(item.selectedColor || '').trim(),
      selectedMaterial: String(item.selectedMaterial || '').trim(),
    })
  }
  return cleaned
}

export function sanitizeGuestWishlistItems(rawItems) {
  if (!Array.isArray(rawItems)) return []
  const seen = new Set()
  const cleaned = []
  for (const entry of rawItems) {
    const productId =
      typeof entry === 'string'
        ? entry.trim()
        : String(entry?.productId || entry?.mongoId || entry?.id || '').trim()
    const slug =
      typeof entry === 'object' && entry?.slug
        ? String(entry.slug).trim().toLowerCase()
        : !/^[a-fA-F0-9]{24}$/.test(productId)
          ? productId.toLowerCase()
          : ''
    const dedupeKey = slug || productId
    if (!dedupeKey || seen.has(dedupeKey)) continue
    seen.add(dedupeKey)
    cleaned.push({ productId, slug })
  }
  return cleaned
}

export function readGuestCart() {
  const stored = safeReadJSON(GUEST_CART_KEY)
  if (stored && Array.isArray(stored.items)) {
    return sanitizeGuestCartItems(stored.items)
  }
  // Transparent one-time fallback for older browser sessions
  const legacy = safeReadJSON(LEGACY_CART_KEY)
  if (Array.isArray(legacy) && legacy.length > 0) {
    return sanitizeGuestCartItems(legacy)
  }
  return []
}

export function writeGuestCart(items) {
  const sanitized = sanitizeGuestCartItems(items)
  safeWriteJSON(GUEST_CART_KEY, { items: sanitized })
  // Keep legacy key removed once canonical key is populated
  safeRemove(LEGACY_CART_KEY)
  return sanitized
}

export function clearGuestCartStorage() {
  safeRemove(GUEST_CART_KEY)
  safeRemove(LEGACY_CART_KEY)
}

export function readGuestWishlist() {
  const stored = safeReadJSON(GUEST_WISHLIST_KEY)
  if (stored && Array.isArray(stored.items)) {
    return sanitizeGuestWishlistItems(stored.items)
  }
  const legacy = safeReadJSON(LEGACY_WISHLIST_KEY)
  if (Array.isArray(legacy) && legacy.length > 0) {
    return sanitizeGuestWishlistItems(legacy)
  }
  return []
}

export function writeGuestWishlist(items) {
  const sanitized = sanitizeGuestWishlistItems(items)
  safeWriteJSON(GUEST_WISHLIST_KEY, { items: sanitized })
  safeRemove(LEGACY_WISHLIST_KEY)
  return sanitized
}

export function clearGuestWishlistStorage() {
  safeRemove(GUEST_WISHLIST_KEY)
  safeRemove(LEGACY_WISHLIST_KEY)
}

function cartEntryDedupeKey(item) {
  const idPart = String(item.slug || item.productId || '').trim().toLowerCase()
  const colorPart = String(item.selectedColor || '').trim().toLowerCase()
  const matPart = String(item.selectedMaterial || '').trim().toLowerCase()
  return `${idPart}::${colorPart}::${matPart}`
}

/**
 * Preserves ONLY pre-login guest cart items before a successful login merge
 * clears the active `aureva_guest_cart` key. Never stores authenticated items.
 */
export function saveGuestCartBackup(items) {
  const sanitized = sanitizeGuestCartItems(items)
  if (sanitized.length === 0) return
  safeWriteJSON(GUEST_CART_BACKUP_KEY, { items: sanitized })
}

export function saveGuestWishlistBackup(items) {
  const sanitized = sanitizeGuestWishlistItems(items)
  if (sanitized.length === 0) return
  safeWriteJSON(GUEST_WISHLIST_BACKUP_KEY, { items: sanitized })
}

/**
 * Restores the pre-login guest cart back into `aureva_guest_cart` on logout,
 * deduplicating against any unmerged entries still in `aureva_guest_cart`.
 */
export function restoreGuestCartBackup() {
  const backup = safeReadJSON(GUEST_CART_BACKUP_KEY)
  const backupItems =
    backup && Array.isArray(backup.items)
      ? sanitizeGuestCartItems(backup.items)
      : []
  const currentItems = readGuestCart()

  if (backupItems.length === 0) {
    safeRemove(GUEST_CART_BACKUP_KEY)
    return currentItems
  }

  const seen = new Set()
  const merged = []
  for (const item of [...currentItems, ...backupItems]) {
    const key = cartEntryDedupeKey(item)
    if (seen.has(key)) continue
    seen.add(key)
    merged.push(item)
  }

  writeGuestCart(merged)
  safeRemove(GUEST_CART_BACKUP_KEY)
  return merged
}

/**
 * Restores the pre-login guest wishlist back into `aureva_guest_wishlist` on logout,
 * deduplicating against any unmerged entries still in `aureva_guest_wishlist`.
 */
export function restoreGuestWishlistBackup() {
  const backup = safeReadJSON(GUEST_WISHLIST_BACKUP_KEY)
  const backupItems =
    backup && Array.isArray(backup.items)
      ? sanitizeGuestWishlistItems(backup.items)
      : []
  const currentItems = readGuestWishlist()

  if (backupItems.length === 0) {
    safeRemove(GUEST_WISHLIST_BACKUP_KEY)
    return currentItems
  }

  const merged = sanitizeGuestWishlistItems([...currentItems, ...backupItems])
  writeGuestWishlist(merged)
  safeRemove(GUEST_WISHLIST_BACKUP_KEY)
  return merged
}

export function clearGuestBackups() {
  safeRemove(GUEST_CART_BACKUP_KEY)
  safeRemove(GUEST_WISHLIST_BACKUP_KEY)
}
