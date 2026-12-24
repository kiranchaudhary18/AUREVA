import { EMPTY_ADDRESS } from '../data/deliveryOptions'

export const ORDERS_HISTORY_KEY = 'aureva_orders_history'
export const LAST_DEMO_ORDER_KEY = 'aureva_last_demo_order'
export const ADDRESS_BOOK_KEY = 'aureva_saved_addresses'
export const LEGACY_ADDRESS_KEY = 'aureva_saved_address'
export const NOTIFICATION_PREFS_KEY = 'aureva_notification_prefs'

export const ORDER_STATUSES = [
  'Order Placed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
]

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota/privacy restrictions
  }
}

/**
 * Loads all frontend demo orders placed through Checkout, keeping backwards
 * compatibility with aureva_last_demo_order.
 */
export function loadOrders() {
  const history = readJSON(ORDERS_HISTORY_KEY, [])
  const safeHistory = Array.isArray(history) ? history : []
  const legacyOrder = readJSON(LAST_DEMO_ORDER_KEY, null)

  let combined = [...safeHistory]
  if (
    legacyOrder?.reference &&
    !combined.some((order) => order.reference === legacyOrder.reference)
  ) {
    combined = [
      {
        ...legacyOrder,
        status: legacyOrder.status || 'Order Placed',
        createdAtIso: legacyOrder.createdAtIso || new Date().toISOString(),
      },
      ...combined,
    ]
  }

  return combined
    .map((order) => ({
      ...order,
      status: ORDER_STATUSES.includes(order.status)
        ? order.status
        : 'Order Placed',
    }))
    .sort((a, b) =>
      String(b.createdAtIso || '').localeCompare(String(a.createdAtIso || '')),
    )
}

export function saveOrderRecord(order) {
  const record = {
    ...order,
    status: order.status || 'Order Placed',
    createdAtIso: order.createdAtIso || new Date().toISOString(),
  }
  const existing = loadOrders().filter(
    (item) => item.reference !== record.reference,
  )
  writeJSON(ORDERS_HISTORY_KEY, [record, ...existing])
  writeJSON(LAST_DEMO_ORDER_KEY, record)
  return record
}

export function findOrderById(orderId) {
  if (!orderId) return null
  const normalized = String(orderId).trim().toUpperCase()
  return (
    loadOrders().find(
      (order) => String(order.reference || '').toUpperCase() === normalized,
    ) || null
  )
}

/**
 * Loads saved addresses, transparently migrating checkout's legacy single
 * address key so checkout and Account Address Book share one source of truth.
 */
export function loadAddresses() {
  const list = readJSON(ADDRESS_BOOK_KEY, [])
  if (Array.isArray(list) && list.length > 0) {
    return list
  }

  const legacy = readJSON(LEGACY_ADDRESS_KEY, null)
  if (legacy?.fullName && legacy?.street) {
    return [
      {
        ...EMPTY_ADDRESS,
        ...legacy,
        id: legacy.id || 'addr-default-1',
        isDefault: true,
      },
    ]
  }

  return []
}

export function saveAddresses(addresses) {
  const normalized = addresses.map((addr, idx) => ({
    ...EMPTY_ADDRESS,
    ...addr,
    id: addr.id || `addr-${Date.now()}-${idx}`,
  }))

  // Ensure exactly one default if list is non-empty
  if (normalized.length > 0 && !normalized.some((a) => a.isDefault)) {
    normalized[0].isDefault = true
  }

  writeJSON(ADDRESS_BOOK_KEY, normalized)

  const defaultAddr = normalized.find((a) => a.isDefault) || null
  if (defaultAddr) {
    writeJSON(LEGACY_ADDRESS_KEY, defaultAddr)
  } else {
    try {
      window.localStorage.removeItem(LEGACY_ADDRESS_KEY)
    } catch {
      // Ignore storage errors
    }
  }

  return normalized
}

export function getDefaultAddress() {
  const list = loadAddresses()
  return list.find((a) => a.isDefault) || list[0] || EMPTY_ADDRESS
}

export function upsertCheckoutAddress(address) {
  const existing = loadAddresses()
  const matchIdx = existing.findIndex(
    (item) =>
      item.building?.trim().toLowerCase() ===
        address.building?.trim().toLowerCase() &&
      String(item.pinCode || '').trim() === String(address.pinCode || '').trim(),
  )

  if (matchIdx >= 0) {
    const updated = existing.map((item, idx) =>
      idx === matchIdx ? { ...item, ...address, isDefault: true } : { ...item, isDefault: false },
    )
    return saveAddresses(updated)
  }

  const next = [
    { ...EMPTY_ADDRESS, ...address, id: `addr-${Date.now()}`, isDefault: true },
    ...existing.map((item) => ({ ...item, isDefault: false })),
  ]
  return saveAddresses(next)
}

export function loadNotificationPrefs() {
  return readJSON(NOTIFICATION_PREFS_KEY, {
    orderUpdates: true,
    newArrivals: true,
    designJournal: false,
    smsDelivery: true,
  })
}

export function saveNotificationPrefs(prefs) {
  writeJSON(NOTIFICATION_PREFS_KEY, prefs)
}
