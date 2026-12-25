import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  calculateCouponDiscount,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  validateCouponCode,
} from '../data/coupons'
import { ALL_PRODUCTS } from '../data/products'
import { extractApiError } from '../services/api'
import {
  addCartItem,
  bulkAddCartItems,
  clearCartRequest,
  removeCartItem,
  updateCartItem,
} from '../services/cartService'
import { syncGuestShoppingToAccount } from '../services/guestSyncService'
import { fetchProducts } from '../services/productService'
import {
  addWishlistItem,
  clearWishlistRequest,
  moveWishlistItemToCart,
  removeWishlistItem,
} from '../services/wishlistService'
import {
  isMongoObjectId,
  normalizeCartItem,
  normalizeProduct,
} from '../utils/apiAdapters'
import {
  clearGuestCartStorage,
  clearGuestWishlistStorage,
  GUEST_CART_KEY,
  GUEST_WISHLIST_KEY,
  readGuestCart,
  readGuestWishlist,
  restoreGuestCartBackup,
  restoreGuestWishlistBackup,
  writeGuestCart,
  writeGuestWishlist,
} from '../utils/guestStorage'
import { StoreContext } from './storeContext'

const COUPON_STORAGE_KEY = 'aureva_applied_coupon'
const SAVED_STORAGE_KEY = 'aureva_saved_items'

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
    // Ignore storage quota/privacy errors
  }
}

export function buildVariantKey(product) {
  return [
    product.mongoId || product.id,
    product.selectedColor || '',
    product.selectedMaterial || '',
    product.selectedSize || '',
  ].join('::')
}

function buildProductLookup(productsList) {
  const byKey = new Map()
  for (const prod of productsList) {
    if (!prod) continue
    if (prod.id) byKey.set(String(prod.id), prod)
    if (prod.slug) byKey.set(String(prod.slug).toLowerCase(), prod)
    if (prod.mongoId) byKey.set(String(prod.mongoId), prod)
  }
  return byKey
}

function hydrateGuestCart(guestEntries, lookup) {
  const hydrated = []
  for (const entry of guestEntries) {
    const match =
      lookup.get(entry.productId) ||
      lookup.get(entry.slug) ||
      lookup.get(String(entry.productId).toLowerCase())
    if (!match) continue
    const selectedColor = entry.selectedColor || ''
    const selectedMaterial = entry.selectedMaterial || ''
    const maxStock = match.stockCount > 0 ? match.stockCount : Infinity
    const qty = Math.max(1, Math.min(maxStock, Number(entry.quantity) || 1))
    hydrated.push({
      ...match,
      selectedColor,
      selectedMaterial,
      quantity: qty,
      variantKey: buildVariantKey({
        ...match,
        selectedColor,
        selectedMaterial,
      }),
    })
  }
  return hydrated
}

function toGuestCartEntries(cartItemsList) {
  return cartItemsList.map((item) => ({
    productId: item.mongoId || item.id,
    slug: item.slug || (!isMongoObjectId(item.id) ? item.id : ''),
    quantity: Math.max(1, Number(item.quantity) || 1),
    selectedColor: item.selectedColor || '',
    selectedMaterial: item.selectedMaterial || '',
  }))
}

function toGuestWishlistEntries(ids, lookup) {
  return ids.map((id) => {
    const match = lookup.get(id) || lookup.get(String(id).toLowerCase())
    return {
      productId: match?.mongoId || String(id),
      slug: match?.slug || (!isMongoObjectId(String(id)) ? String(id) : ''),
    }
  })
}

/**
 * Centralized storefront state provider (Cart & Wishlist).
 * - Guest users persist ONLY product identifiers/variants in:
 *     `aureva_guest_cart` & `aureva_guest_wishlist` (no prices/tokens).
 * - Hydrates live pricing & stock from GET /api/products when available.
 * - On login/signup, independently merges guest Cart & Wishlist into MongoDB,
 *   clearing each guest key ONLY after its own merge succeeds.
 * - Syncs guest updates across open browser tabs via the `storage` event.
 */
export function StoreProvider({ children }) {
  const localLookup = useMemo(() => buildProductLookup(ALL_PRODUCTS), [])
  const [liveCatalog, setLiveCatalog] = useState(null)

  const activeLookup = useMemo(
    () => buildProductLookup(liveCatalog || ALL_PRODUCTS),
    [liveCatalog],
  )
  const activeLookupRef = useRef(activeLookup)
  activeLookupRef.current = activeLookup

  const [cartItems, setCartItems] = useState(() =>
    hydrateGuestCart(readGuestCart(), buildProductLookup(ALL_PRODUCTS)),
  )
  const cartItemsRef = useRef(cartItems)
  cartItemsRef.current = cartItems
  const [backendCartSummary, setBackendCartSummary] = useState(null)
  const [savedItems, setSavedItems] = useState(() => {
    const stored = readJSON(SAVED_STORAGE_KEY, [])
    return Array.isArray(stored) ? stored : []
  })
  const [wishlistIds, setWishlistIds] = useState(() =>
    readGuestWishlist().map((entry) => entry.slug || entry.productId),
  )
  const [backendWishlistItems, setBackendWishlistItems] = useState([])
  const [appliedCoupon, setAppliedCoupon] = useState(() =>
    readJSON(COUPON_STORAGE_KEY, null),
  )

  const [authUser, setAuthUser] = useState(null)
  const [isCartSyncing, setIsCartSyncing] = useState(false)
  const [isWishlistLoading, setIsWishlistLoading] = useState(false)
  const [wishlistError, setWishlistError] = useState('')
  const [guestMergeStatus, setGuestMergeStatus] = useState({
    cartFailed: false,
    wishlistFailed: false,
  })
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState(null)
  const [toastMessage, setToastMessage] = useState(null)

  const toastTimerRef = useRef(null)
  const inFlightKeysRef = useRef(new Set())
  const activeMergeEpochRef = useRef(null)
  const authUserIdRef = useRef(null)
  // Monotonically incremented on every auth boundary (logout-start, logout,
  // session-expiry, login, signup, account switch) so stale in-flight API
  // responses from a previous session can NEVER overwrite current state.
  const authEpochRef = useRef(0)

  const isAuthActive = Boolean(authUser?.id)
  authUserIdRef.current = authUser?.id || null

  const showToast = useCallback((message) => {
    setToastMessage(message)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null)
    }, 3200)
  }, [])

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToastMessage(null)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  const refreshGuestCatalog = useCallback(async (signal) => {
    const requestEpoch = authEpochRef.current
    try {
      const res = await fetchProducts(
        { page: 1, limit: 50 },
        signal ? { signal } : undefined,
      )
      if (authEpochRef.current !== requestEpoch || authUserIdRef.current) return
      const apiList = res?.data?.products
      if (Array.isArray(apiList) && apiList.length > 0) {
        const normalized = apiList.map(normalizeProduct).filter(Boolean)
        setLiveCatalog(normalized)
        const lookup = buildProductLookup(normalized)
        setCartItems(hydrateGuestCart(readGuestCart(), lookup))
      }
    } catch {
      // Keep local fallback lookup seamlessly if backend is offline
    }
  }, [])

  // Refresh trusted live pricing/stock for guest hydration whenever products load
  useEffect(() => {
    const hasGuestData =
      readGuestCart().length > 0 || readGuestWishlist().length > 0
    if (!hasGuestData) return undefined

    const controller = new AbortController()
    refreshGuestCatalog(controller.signal)
    return () => {
      controller.abort()
    }
  }, [refreshGuestCatalog])

  const applyBackendCartPayload = useCallback((cartData) => {
    if (!cartData) return
    const normalized = Array.isArray(cartData.items)
      ? cartData.items.map(normalizeCartItem)
      : []
    setCartItems(normalized)
    setBackendCartSummary(cartData.summary || null)
  }, [])

  const applyBackendWishlistPayload = useCallback((wishlistData) => {
    const list = Array.isArray(wishlistData?.items) ? wishlistData.items : []
    setBackendWishlistItems(list)
    setWishlistIds(list.map((item) => item.slug || item.productId))
  }, [])

  /**
   * Runs independent, idempotent synchronization of guest Cart & Wishlist into
   * the authenticated user's MongoDB account. Clears each guest key ONLY after
   * its own merge succeeds — never deletes data on failure.
   */
  const syncAndMergeAccountStore = useCallback(async () => {
    const myEpoch = authEpochRef.current
    if (activeMergeEpochRef.current === myEpoch) return
    activeMergeEpochRef.current = myEpoch
    setIsCartSyncing(true)
    setIsWishlistLoading(true)
    setWishlistError('')

    const isStale = () => authEpochRef.current !== myEpoch

    try {
      const outcome = await syncGuestShoppingToAccount({ isStale })
      if (outcome.stale || isStale()) return

      if (outcome.cart) applyBackendCartPayload(outcome.cart)
      if (outcome.wishlist) applyBackendWishlistPayload(outcome.wishlist)

      if (outcome.wishlistFailed) {
        setWishlistError(outcome.wishlistError || 'Unable to sync your wishlist.')
      }

      setGuestMergeStatus({
        cartFailed: outcome.cartFailed,
        wishlistFailed: outcome.wishlistFailed,
      })

      if (outcome.mergedCartCount > 0 || outcome.mergedWishlistCount > 0) {
        const parts = []
        if (outcome.mergedCartCount > 0) {
          parts.push(`${outcome.mergedCartCount} cart item(s)`)
        }
        if (outcome.mergedWishlistCount > 0) {
          parts.push(`${outcome.mergedWishlistCount} wishlist item(s)`)
        }
        showToast(`Synced ${parts.join(' and ')} to your account`)
      } else if (outcome.cartFailed || outcome.wishlistFailed) {
        showToast(
          'Some guest items could not sync yet. Your saved items are safe.',
        )
      }
    } finally {
      if (activeMergeEpochRef.current === myEpoch) {
        activeMergeEpochRef.current = null
      }
      if (!isStale()) {
        setIsCartSyncing(false)
        setIsWishlistLoading(false)
      }
    }
  }, [applyBackendCartPayload, applyBackendWishlistPayload, showToast])

  const retryWishlistSync = useCallback(async () => {
    if (!authUserIdRef.current) return
    await syncAndMergeAccountStore()
  }, [syncAndMergeAccountStore])

  const restoreGuestShoppingState = useCallback(() => {
    const restoredCart = restoreGuestCartBackup()
    const restoredWishlist = restoreGuestWishlistBackup()
    const hydratedCart = hydrateGuestCart(restoredCart, activeLookupRef.current)
    setCartItems(hydratedCart)
    setWishlistIds(
      restoredWishlist.map((entry) => entry.slug || entry.productId),
    )
    if (
      restoredCart.length > 0 &&
      hydratedCart.length < restoredCart.length
    ) {
      refreshGuestCatalog()
    }
  }, [refreshGuestCatalog])

  // Subscribe to AuthProvider changes (never wipes guest storage during auth checks!)
  useEffect(() => {
    function handleLogoutStart() {
      // Immediately invalidate every in-flight authenticated API request
      // BEFORE the network logout call resolves so no stale response can leak.
      authEpochRef.current += 1
      activeMergeEpochRef.current = null
      inFlightKeysRef.current.clear()
      authUserIdRef.current = null
      setAuthUser(null)
      setCartItems([])
      setBackendCartSummary(null)
      setBackendWishlistItems([])
      setWishlistIds([])
      setWishlistError('')
      setGuestMergeStatus({ cartFailed: false, wishlistFailed: false })
      setAppliedCoupon(null)
      setIsCartSyncing(false)
      setIsWishlistLoading(false)
    }

    function handleAuthChanged(event) {
      const nextUser = event?.detail?.user || null
      const reason = event?.detail?.reason || 'update'
      const prevUserId = authUserIdRef.current

      if (nextUser?.id) {
        authUserIdRef.current = nextUser.id
        setAuthUser(nextUser)

        // Profile edits do not change account ownership or require re-merging
        if (reason === 'profile' && prevUserId === nextUser.id) {
          return
        }

        // Switching accounts or logging in from guest starts a fresh epoch
        if (prevUserId !== nextUser.id) {
          authEpochRef.current += 1
          activeMergeEpochRef.current = null
          inFlightKeysRef.current.clear()
          if (prevUserId) {
            setCartItems([])
            setBackendCartSummary(null)
            setBackendWishlistItems([])
            setWishlistIds([])
            setAppliedCoupon(null)
          }
        }
        syncAndMergeAccountStore()
      } else {
        const wasAuthenticatedTransition =
          reason === 'logout' ||
          reason === 'session-expired' ||
          reason === 'password-reset' ||
          Boolean(prevUserId)

        authEpochRef.current += 1
        activeMergeEpochRef.current = null
        inFlightKeysRef.current.clear()
        authUserIdRef.current = null
        setAuthUser(null)
        setBackendCartSummary(null)
        setBackendWishlistItems([])
        setWishlistError('')
        setGuestMergeStatus({ cartFailed: false, wishlistFailed: false })
        setIsCartSyncing(false)
        setIsWishlistLoading(false)

        if (wasAuthenticatedTransition) {
          // Logout / Expiry: NEVER copy previous account data into guest storage!
          // Clear stale coupon and restore the original pre-login guest snapshot.
          setAppliedCoupon(null)
          restoreGuestShoppingState()
        } else {
          // Initial guest boot: simply hydrate from existing guest localStorage
          setCartItems(hydrateGuestCart(readGuestCart(), activeLookupRef.current))
          setWishlistIds(
            readGuestWishlist().map((entry) => entry.slug || entry.productId),
          )
        }
      }
    }

    window.addEventListener('aureva:auth-logout-start', handleLogoutStart)
    window.addEventListener('aureva:auth-changed', handleAuthChanged)
    return () => {
      window.removeEventListener('aureva:auth-logout-start', handleLogoutStart)
      window.removeEventListener('aureva:auth-changed', handleAuthChanged)
    }
  }, [syncAndMergeAccountStore, restoreGuestShoppingState])

  // Cross-tab persistence synchronization for guest shopping
  useEffect(() => {
    function handleStorageEvent(event) {
      if (authUserIdRef.current) return
      if (event.key === GUEST_CART_KEY) {
        setCartItems(hydrateGuestCart(readGuestCart(), activeLookupRef.current))
      } else if (event.key === GUEST_WISHLIST_KEY) {
        setWishlistIds(
          readGuestWishlist().map((entry) => entry.slug || entry.productId),
        )
      }
    }

    window.addEventListener('storage', handleStorageEvent)
    return () => window.removeEventListener('storage', handleStorageEvent)
  }, [])

  // Persist non-sensitive auxiliary keys
  useEffect(() => {
    writeJSON(SAVED_STORAGE_KEY, savedItems)
  }, [savedItems])

  useEffect(() => {
    writeJSON(COUPON_STORAGE_KEY, appliedCoupon)
  }, [appliedCoupon])

  useEffect(() => {
    if (cartItems.length === 0 && appliedCoupon) {
      setAppliedCoupon(null)
    }
  }, [cartItems.length, appliedCoupon])

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      if (product.inStock === false) {
        const message = `${product.name} is currently out of stock`
        showToast(message)
        return { ok: false, reason: 'out_of_stock', error: message }
      }

      const qtyToAdd = Math.max(1, quantity)
      const mongoId =
        product.mongoId || (isMongoObjectId(product.id) ? product.id : null)

      if (isAuthActive && mongoId) {
        const myEpoch = authEpochRef.current
        const lockKey = `add:${mongoId}:${product.selectedColor || ''}:${product.selectedMaterial || ''}`
        if (inFlightKeysRef.current.has(lockKey)) {
          return { ok: false, duplicate: true, error: 'Request already in progress.' }
        }
        inFlightKeysRef.current.add(lockKey)
        try {
          const res = await addCartItem({
            productId: mongoId,
            quantity: qtyToAdd,
            selectedColor: product.selectedColor || '',
            selectedMaterial: product.selectedMaterial || '',
          })
          if (authEpochRef.current !== myEpoch) {
            return { ok: false, stale: true }
          }
          applyBackendCartPayload(res?.data?.cart)
          showToast(`Added ${product.name} to your cart`)
          return { ok: true }
        } catch (err) {
          if (authEpochRef.current !== myEpoch) {
            return { ok: false, stale: true }
          }
          const message = extractApiError(err, 'Unable to add item to cart.')
          showToast(message)
          return { ok: false, error: message }
        } finally {
          inFlightKeysRef.current.delete(lockKey)
        }
      }

      const variantKey = buildVariantKey(product)
      setCartItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.variantKey === variantKey)
        const nextList =
          existingIndex >= 0
            ? prev.map((item, idx) => {
                if (idx !== existingIndex) return item
                const maxStock = item.stockCount || Infinity
                return {
                  ...item,
                  quantity: Math.min(maxStock, item.quantity + qtyToAdd),
                }
              })
            : [
                ...prev,
                {
                  ...product,
                  variantKey,
                  quantity: Math.min(product.stockCount || Infinity, qtyToAdd),
                },
              ]
        writeGuestCart(toGuestCartEntries(nextList))
        return nextList
      })
      showToast(`Added ${product.name} to your cart`)
      return { ok: true }
    },
    [isAuthActive, applyBackendCartPayload, showToast],
  )

  /**
   * Bulk-adds multiple items (e.g. from My Dream Home) into the existing cart.
   * - Authenticated users: calls POST /api/cart/bulk-add (server-validated & priced).
   * - Guest users: merges safely into existing aureva_guest_cart with stock clamping
   *   and duplicate prevention, preserving all prior guest cart items.
   */
  const bulkAddToCart = useCallback(
    async (entries = [], liveProductsByKey = {}) => {
      const safeEntries = Array.isArray(entries) ? entries : []
      if (safeEntries.length === 0) {
        return {
          ok: true,
          mode: isAuthActive ? 'authenticated' : 'guest',
          addedItems: [],
          unavailableItems: [],
          validationErrors: [],
        }
      }

      if (isAuthActive) {
        const myEpoch = authEpochRef.current
        const payload = safeEntries.map((entry) => ({
          productId: String(entry.productId || ''),
          variantId: entry.variantId ? String(entry.variantId) : null,
          selectedColor: String(entry.selectedColor || '').trim(),
          selectedMaterial: String(entry.selectedMaterial || '').trim(),
          quantity: Math.max(1, Math.min(99, Math.floor(Number(entry.quantity) || 1))),
        }))
        try {
          const res = await bulkAddCartItems(payload)
          if (authEpochRef.current !== myEpoch) {
            return { ok: false, stale: true, addedItems: [], unavailableItems: [], validationErrors: [] }
          }
          const data = res?.data || {}
          if (data.cart) applyBackendCartPayload(data.cart)
          return {
            ok: true,
            mode: 'authenticated',
            cart: data.cart || null,
            addedItems: data.addedItems || [],
            unavailableItems: data.unavailableItems || [],
            validationErrors: data.validationErrors || [],
          }
        } catch (err) {
          if (authEpochRef.current !== myEpoch) {
            return { ok: false, stale: true, addedItems: [], unavailableItems: [], validationErrors: [] }
          }
          return {
            ok: false,
            mode: 'authenticated',
            error: extractApiError(err, 'Unable to add collection items to your cart.'),
            addedItems: [],
            unavailableItems: [],
            validationErrors: [],
          }
        }
      }

      // Guest mode: merge into existing guest cart preserving prior items & variants
      // Computed outside setCartItems updater so React StrictMode never double-pushes results.
      const addedItems = []
      const unavailableItems = []
      const validationErrors = []
      const nextList = cartItemsRef.current.map((item) => ({ ...item }))

      for (const entry of safeEntries) {
        const pid = String(entry.productId || '').trim()
        const slugKey = String(entry.slug || '').trim().toLowerCase()
        const product =
          liveProductsByKey[slugKey] ||
          liveProductsByKey[pid] ||
          activeLookupRef.current.get(pid) ||
          activeLookupRef.current.get(slugKey)

        if (!product) {
          unavailableItems.push({
            productId: pid || slugKey,
            name: entry.name || slugKey || 'Product',
            reason: 'Product could not be loaded from catalog.',
          })
          continue
        }

        let availableStock = Math.max(0, Number(product.stockCount ?? product.stock ?? 0))
        let canonicalColor = String(entry.selectedColor || '').trim()
        let canonicalMaterial = String(entry.selectedMaterial || '').trim()

        if (entry.variantId) {
          const variants = Array.isArray(product.variants) ? product.variants : []
          const matched = variants.find((v) => String(v._id) === String(entry.variantId))
          if (!matched) {
            unavailableItems.push({
              productId: product.mongoId || product.id,
              name: product.name,
              reason: 'Selected variant is no longer available. Please choose another option.',
            })
            continue
          }
          availableStock = Math.max(0, Number(matched.stock ?? 0))
          canonicalColor = matched.color || canonicalColor
          canonicalMaterial = matched.material || canonicalMaterial
        } else if (
          canonicalColor &&
          Array.isArray(product.colorOptions) &&
          product.colorOptions.length > 0
        ) {
          const matchedColor = product.colorOptions.find(
            (c) => String(c.name || '').trim().toLowerCase() === canonicalColor.toLowerCase(),
          )
          if (!matchedColor) {
            validationErrors.push({
              productId: product.mongoId || product.id,
              name: product.name,
              reason: `Colour "${canonicalColor}" is not an available option for ${product.name}.`,
            })
            continue
          }
          canonicalColor = matchedColor.name
        }

        if (!product.inStock || availableStock <= 0) {
          unavailableItems.push({
            productId: product.mongoId || product.id,
            name: product.name,
            reason: 'Currently out of stock.',
          })
          continue
        }

        const requestedQty = Math.max(1, Math.min(99, Math.floor(Number(entry.quantity) || 1)))
        const variantKey = buildVariantKey({
          ...product,
          selectedColor: canonicalColor,
          selectedMaterial: canonicalMaterial,
        })

        const existingIdx = nextList.findIndex((i) => i.variantKey === variantKey)
        const existingQty = existingIdx >= 0 ? Number(nextList[existingIdx].quantity || 0) : 0
        const remaining = availableStock - existingQty

        if (remaining <= 0) {
          unavailableItems.push({
            productId: product.mongoId || product.id,
            name: product.name,
            reason: `Already at max available stock (${availableStock}) in your cart.`,
          })
          continue
        }

        const qtyToAdd = Math.min(requestedQty, remaining)
        if (existingIdx >= 0) {
          nextList[existingIdx].quantity = existingQty + qtyToAdd
        } else {
          nextList.push({
            ...product,
            selectedColor: canonicalColor,
            selectedMaterial: canonicalMaterial,
            stockCount: availableStock,
            variantKey,
            quantity: qtyToAdd,
          })
        }

        addedItems.push({
          productId: product.mongoId || product.id,
          slug: product.slug,
          name: product.name,
          selectedColor: canonicalColor,
          selectedMaterial: canonicalMaterial,
          quantity: qtyToAdd,
          partial: qtyToAdd < requestedQty,
        })

        if (qtyToAdd < requestedQty) {
          unavailableItems.push({
            productId: product.mongoId || product.id,
            name: product.name,
            reason: `Only ${qtyToAdd} of ${requestedQty} added due to available stock (${availableStock}).`,
          })
        }
      }

      cartItemsRef.current = nextList
      writeGuestCart(toGuestCartEntries(nextList))
      setCartItems(nextList)

      return {
        ok: true,
        mode: 'guest',
        addedItems,
        unavailableItems,
        validationErrors,
      }
    },
    [isAuthActive, applyBackendCartPayload],
  )

  const removeFromCart = useCallback(
    async (variantKeyOrId) => {
      const target = cartItems.find(
        (item) =>
          item.variantKey === variantKeyOrId ||
          item.cartItemId === variantKeyOrId ||
          item.id === variantKeyOrId,
      )

      if (isAuthActive && target?.cartItemId) {
        const myEpoch = authEpochRef.current
        const lockKey = `rem:${target.cartItemId}`
        if (inFlightKeysRef.current.has(lockKey)) return
        inFlightKeysRef.current.add(lockKey)
        try {
          const res = await removeCartItem(target.cartItemId)
          if (authEpochRef.current !== myEpoch) return
          applyBackendCartPayload(res?.data?.cart)
          showToast(`Removed ${target.name} from your cart`)
        } catch (err) {
          if (authEpochRef.current !== myEpoch) return
          showToast(extractApiError(err, 'Unable to remove item from cart.'))
        } finally {
          inFlightKeysRef.current.delete(lockKey)
        }
        return
      }

      setCartItems((prev) => {
        const nextList = prev.filter(
          (item) =>
            item.variantKey !== variantKeyOrId && item.id !== variantKeyOrId,
        )
        writeGuestCart(toGuestCartEntries(nextList))
        return nextList
      })
      if (target) showToast(`Removed ${target.name} from your cart`)
    },
    [cartItems, isAuthActive, applyBackendCartPayload, showToast],
  )

  const updateCartQuantity = useCallback(
    async (variantKeyOrId, quantity) => {
      const nextQty = Math.max(1, Number(quantity) || 1)
      const target = cartItems.find(
        (item) =>
          item.variantKey === variantKeyOrId ||
          item.cartItemId === variantKeyOrId ||
          item.id === variantKeyOrId,
      )

      if (isAuthActive && target?.cartItemId) {
        const myEpoch = authEpochRef.current
        const lockKey = `qty:${target.cartItemId}`
        if (inFlightKeysRef.current.has(lockKey)) return
        inFlightKeysRef.current.add(lockKey)
        try {
          const res = await updateCartItem(target.cartItemId, { quantity: nextQty })
          if (authEpochRef.current !== myEpoch) return
          applyBackendCartPayload(res?.data?.cart)
        } catch (err) {
          if (authEpochRef.current !== myEpoch) return
          showToast(extractApiError(err, 'Unable to update quantity.'))
        } finally {
          inFlightKeysRef.current.delete(lockKey)
        }
        return
      }

      setCartItems((prev) => {
        const nextList = prev.map((item) => {
          if (item.variantKey !== variantKeyOrId && item.id !== variantKeyOrId) {
            return item
          }
          const maxStock = item.stockCount || Infinity
          return { ...item, quantity: Math.max(1, Math.min(maxStock, nextQty)) }
        })
        writeGuestCart(toGuestCartEntries(nextList))
        return nextList
      })
    },
    [cartItems, isAuthActive, applyBackendCartPayload, showToast],
  )

  const clearCart = useCallback(async () => {
    const myEpoch = authEpochRef.current
    if (isAuthActive) {
      try {
        await clearCartRequest()
      } catch {
        // Proceed to reset UI state
      }
      if (authEpochRef.current !== myEpoch) return
    } else {
      clearGuestCartStorage()
    }
    setCartItems([])
    setBackendCartSummary(null)
    setAppliedCoupon(null)
  }, [isAuthActive])

  const toggleWishlist = useCallback(
    async (product) => {
      const lookupId = product.slug || product.id
      const mongoId =
        product.mongoId || (isMongoObjectId(product.id) ? product.id : null)

      if (isAuthActive && mongoId) {
        const myEpoch = authEpochRef.current
        const exists = wishlistIds.includes(lookupId) || wishlistIds.includes(mongoId)
        try {
          if (exists) {
            const res = await removeWishlistItem(mongoId)
            if (authEpochRef.current !== myEpoch) return
            applyBackendWishlistPayload(res?.data?.wishlist)
            showToast(`Removed ${product.name} from wishlist`)
          } else {
            const res = await addWishlistItem(mongoId)
            if (authEpochRef.current !== myEpoch) return
            applyBackendWishlistPayload(res?.data?.wishlist)
            showToast(`Saved ${product.name} to wishlist`)
          }
        } catch (err) {
          if (authEpochRef.current !== myEpoch) return
          showToast(extractApiError(err, 'Unable to update wishlist.'))
        }
        return
      }

      setWishlistIds((prev) => {
        const exists = prev.includes(lookupId)
        const nextIds = exists
          ? prev.filter((id) => id !== lookupId)
          : [...prev, lookupId]
        writeGuestWishlist(
          toGuestWishlistEntries(nextIds, activeLookupRef.current || localLookup),
        )
        showToast(
          exists
            ? `Removed ${product.name} from wishlist`
            : `Saved ${product.name} to wishlist`,
        )
        return nextIds
      })
    },
    [isAuthActive, wishlistIds, applyBackendWishlistPayload, showToast, localLookup],
  )

  const moveWishlistToCart = useCallback(
    async (product) => {
      const mongoId =
        product.mongoId ||
        product.productId ||
        (isMongoObjectId(product.id) ? product.id : null)
      if (isAuthActive && mongoId) {
        const myEpoch = authEpochRef.current
        try {
          const res = await moveWishlistItemToCart(mongoId, { quantity: 1 })
          if (authEpochRef.current !== myEpoch) return { ok: false, stale: true }
          if (res?.data?.cart) applyBackendCartPayload(res.data.cart)
          if (res?.data?.wishlist) applyBackendWishlistPayload(res.data.wishlist)
          showToast(`Moved ${product.name} to your cart`)
          return { ok: true }
        } catch (err) {
          if (authEpochRef.current !== myEpoch) return { ok: false, stale: true }
          const message = extractApiError(err, 'Unable to move item to cart.')
          showToast(message)
          return { ok: false, error: message }
        }
      }
      await addToCart(product, 1)
      await toggleWishlist(product)
      return { ok: true }
    },
    [
      isAuthActive,
      applyBackendCartPayload,
      applyBackendWishlistPayload,
      addToCart,
      toggleWishlist,
      showToast,
    ],
  )

  const clearWishlist = useCallback(async () => {
    if (isAuthActive) {
      const myEpoch = authEpochRef.current
      try {
        await clearWishlistRequest()
        if (authEpochRef.current !== myEpoch) return { ok: false, stale: true }
        setBackendWishlistItems([])
        setWishlistIds([])
        showToast('Wishlist cleared')
        return { ok: true }
      } catch (err) {
        if (authEpochRef.current !== myEpoch) return { ok: false, stale: true }
        const message = extractApiError(err, 'Unable to clear wishlist.')
        showToast(message)
        return { ok: false, error: message }
      }
    }
    setWishlistIds([])
    clearGuestWishlistStorage()
    showToast('Wishlist cleared')
    return { ok: true }
  }, [isAuthActive, showToast])

  const moveAllWishlistToCart = useCallback(
    async (productsToMove = []) => {
      const movedNames = []
      const skippedItems = []
      const myEpoch = authEpochRef.current

      for (const product of productsToMove) {
        if (authEpochRef.current !== myEpoch) break
        if (product.inStock === false) {
          skippedItems.push({
            name: product.name,
            reason: 'Currently out of stock',
          })
          continue
        }

        const mongoId =
          product.mongoId ||
          product.productId ||
          (isMongoObjectId(product.id) ? product.id : null)

        if (isAuthActive && mongoId) {
          try {
            const res = await moveWishlistItemToCart(mongoId, { quantity: 1 })
            if (authEpochRef.current !== myEpoch) break
            if (res?.data?.cart) applyBackendCartPayload(res.data.cart)
            if (res?.data?.wishlist) applyBackendWishlistPayload(res.data.wishlist)
            movedNames.push(product.name)
          } catch (err) {
            if (authEpochRef.current !== myEpoch) break
            skippedItems.push({
              name: product.name,
              reason: extractApiError(err, 'Could not move to cart'),
            })
          }
        } else {
          await addToCart(product, 1)
          const lookupId = product.slug || product.id
          setWishlistIds((prev) => {
            const nextIds = prev.filter((id) => id !== lookupId)
            writeGuestWishlist(
              toGuestWishlistEntries(nextIds, activeLookupRef.current),
            )
            return nextIds
          })
          movedNames.push(product.name)
        }
      }

      if (authEpochRef.current !== myEpoch) {
        return {
          movedCount: 0,
          skippedCount: 0,
          movedNames: [],
          skippedItems: [],
          stale: true,
        }
      }

      if (movedNames.length > 0 && skippedItems.length === 0) {
        showToast(
          `Moved ${movedNames.length} ${movedNames.length === 1 ? 'piece' : 'pieces'} to your cart`,
        )
      } else if (movedNames.length > 0 && skippedItems.length > 0) {
        showToast(
          `Moved ${movedNames.length} to cart; ${skippedItems.length} kept in wishlist`,
        )
      } else if (skippedItems.length > 0) {
        showToast('No eligible in-stock pieces could be moved to your cart')
      }

      return {
        movedCount: movedNames.length,
        skippedCount: skippedItems.length,
        movedNames,
        skippedItems,
      }
    },
    [
      isAuthActive,
      applyBackendCartPayload,
      applyBackendWishlistPayload,
      addToCart,
      showToast,
    ],
  )

  const saveForLater = useCallback(
    async (variantKey) => {
      const target = cartItems.find((item) => item.variantKey === variantKey)
      if (!target) return
      await removeFromCart(variantKey)
      setSavedItems((prev) =>
        prev.some((item) => item.variantKey === variantKey) ? prev : [target, ...prev],
      )
      await toggleWishlist(target)
    },
    [cartItems, removeFromCart, toggleWishlist],
  )

  const moveToCart = useCallback(
    async (variantKey) => {
      const target = savedItems.find((item) => item.variantKey === variantKey)
      if (!target) return
      if (target.inStock === false) {
        showToast(`${target.name} is currently out of stock`)
        return
      }
      setSavedItems((prev) => prev.filter((item) => item.variantKey !== variantKey))
      await addToCart(target, target.quantity || 1)
    },
    [savedItems, addToCart, showToast],
  )

  const removeSavedItem = useCallback(
    (variantKey) => {
      const target = savedItems.find((item) => item.variantKey === variantKey)
      setSavedItems((prev) => prev.filter((item) => item.variantKey !== variantKey))
      if (target) showToast(`Removed ${target.name} from saved items`)
    },
    [savedItems, showToast],
  )

  const isWishlisted = useCallback(
    (productId) => wishlistIds.includes(productId),
    [wishlistIds],
  )

  const cartTotals = useMemo(() => {
    const payableItems = cartItems.filter((item) => item.inStock !== false)

    const subtotal =
      isAuthActive && backendCartSummary?.cartSubtotal !== undefined
        ? Number(backendCartSummary.cartSubtotal)
        : payableItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

    const mrpTotal = payableItems.reduce(
      (sum, item) =>
        sum + Math.max(item.originalPrice || item.price, item.price) * item.quantity,
      0,
    )

    const productDiscount = Math.max(0, mrpTotal - subtotal)
    const couponDiscount = calculateCouponDiscount(appliedCoupon, subtotal)
    const qualifiesForFreeShipping =
      subtotal > 0 && subtotal >= FREE_SHIPPING_THRESHOLD
    const shippingFee =
      subtotal === 0 ? 0 : qualifiesForFreeShipping ? 0 : STANDARD_SHIPPING_FEE
    const total = Math.max(0, subtotal - couponDiscount + shippingFee)
    const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)

    return {
      mrpTotal,
      subtotal,
      productDiscount,
      couponDiscount,
      shippingFee,
      total,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      qualifiesForFreeShipping,
      amountToFreeShipping,
    }
  }, [cartItems, isAuthActive, backendCartSummary, appliedCoupon])

  const applyCoupon = useCallback(
    (rawCode) => {
      const result = validateCouponCode(
        rawCode,
        cartTotals.subtotal,
        appliedCoupon?.code,
      )
      if (!result.valid) {
        return { ok: false, message: result.error }
      }
      setAppliedCoupon(result.coupon)
      showToast(`Coupon ${result.coupon.code} applied`)
      return {
        ok: true,
        message: `${result.coupon.code} applied — ${result.coupon.description}.`,
      }
    },
    [cartTotals.subtotal, appliedCoupon, showToast],
  )

  const removeCoupon = useCallback(() => {
    if (!appliedCoupon) return
    const code = appliedCoupon.code
    setAppliedCoupon(null)
    showToast(`Coupon ${code} removed`)
  }, [appliedCoupon, showToast])

  const openSearch = useCallback(() => {
    setIsMobileMenuOpen(false)
    setQuickViewProduct(null)
    setIsSearchOpen(true)
  }, [])
  const closeSearch = useCallback(() => setIsSearchOpen(false), [])
  const toggleSearch = useCallback(() => {
    setIsMobileMenuOpen(false)
    setQuickViewProduct(null)
    setIsSearchOpen((prev) => !prev)
  }, [])
  const openMobileMenu = useCallback(() => {
    setIsSearchOpen(false)
    setQuickViewProduct(null)
    setIsMobileMenuOpen(true)
  }, [])
  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), [])
  const openQuickView = useCallback((product) => {
    setIsSearchOpen(false)
    setIsMobileMenuOpen(false)
    setQuickViewProduct(product)
  }, [])
  const closeQuickView = useCallback(() => setQuickViewProduct(null), [])

  const value = useMemo(
    () => ({
      cartItems,
      cartCount: cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0),
      cartTotals,
      isCartSyncing,
      guestMergeStatus,
      addToCart,
      bulkAddToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      syncAuthenticatedStore: syncAndMergeAccountStore,
      retryGuestSync: syncAndMergeAccountStore,
      savedItems,
      saveForLater,
      moveToCart,
      removeSavedItem,
      appliedCoupon,
      applyCoupon,
      removeCoupon,
      wishlistIds,
      backendWishlistItems,
      wishlistCount: wishlistIds.length,
      isWishlistLoading,
      wishlistError,
      retryWishlistSync,
      toggleWishlist,
      moveWishlistToCart,
      moveAllWishlistToCart,
      clearWishlist,
      isWishlisted,
      isSearchOpen,
      openSearch,
      closeSearch,
      toggleSearch,
      isMobileMenuOpen,
      openMobileMenu,
      closeMobileMenu,
      quickViewProduct,
      openQuickView,
      closeQuickView,
      toastMessage,
      showToast,
      dismissToast,
    }),
    [
      cartItems,
      cartTotals,
      isCartSyncing,
      guestMergeStatus,
      addToCart,
      bulkAddToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      syncAndMergeAccountStore,
      savedItems,
      saveForLater,
      moveToCart,
      removeSavedItem,
      appliedCoupon,
      applyCoupon,
      removeCoupon,
      wishlistIds,
      backendWishlistItems,
      isWishlistLoading,
      wishlistError,
      retryWishlistSync,
      toggleWishlist,
      moveWishlistToCart,
      moveAllWishlistToCart,
      clearWishlist,
      isWishlisted,
      isSearchOpen,
      openSearch,
      closeSearch,
      toggleSearch,
      isMobileMenuOpen,
      openMobileMenu,
      closeMobileMenu,
      quickViewProduct,
      openQuickView,
      closeQuickView,
      toastMessage,
      showToast,
      dismissToast,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
