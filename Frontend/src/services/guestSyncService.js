import {
  clearGuestCartStorage,
  clearGuestWishlistStorage,
  readGuestCart,
  readGuestWishlist,
  saveGuestCartBackup,
  saveGuestWishlistBackup,
  writeGuestCart,
  writeGuestWishlist,
} from '../utils/guestStorage'
import { extractApiError } from './api'
import { fetchCart, mergeGuestCart } from './cartService'
import { fetchWishlist, mergeGuestWishlist } from './wishlistService'

function devLog(label, detail) {
  if (import.meta.env.DEV) {
    console.info(`[AUREVA:SYNC] ${label}`, detail)
  }
}

function removeConfirmedEntries(entries, confirmedKeysSet, isCart = false) {
  return entries.filter((entry) => {
    const pid = String(entry.productId || '').trim()
    const slug = String(entry.slug || '').trim().toLowerCase()
    if (confirmedKeysSet.has(pid) || (slug && confirmedKeysSet.has(slug))) {
      return false
    }
    // Keep unresolved items intact so nothing is silently lost
    if (isCart && !pid && !slug) return false
    return true
  })
}

/**
 * Coordinates independent, idempotent synchronization of guest Cart & Wishlist
 * into the authenticated user's MongoDB account:
 *
 *   1. Captures guest snapshots BEFORE calling any backend endpoint.
 *   2. Runs Cart merge and Wishlist merge independently (`Promise.allSettled`).
 *   3. Fetches authoritative final GET /api/cart and GET /api/wishlist.
 *   4. Removes ONLY confirmed merged/already-saved items from localStorage —
 *      unresolved or failed items remain safely preserved for retry.
 *
 * Never logs passwords, JWT tokens, cookies, or secrets.
 */
export async function syncGuestShoppingToAccount({ isStale = () => false } = {}) {
  const guestCartSnapshot = readGuestCart()
  const guestWishlistSnapshot = readGuestWishlist()

  // Preserve ONLY legitimate pre-login guest items so logout can restore
  // the original guest shopping session without ever exposing account data.
  if (guestCartSnapshot.length > 0 && !isStale()) {
    saveGuestCartBackup(guestCartSnapshot)
  }
  if (guestWishlistSnapshot.length > 0 && !isStale()) {
    saveGuestWishlistBackup(guestWishlistSnapshot)
  }

  devLog('Captured guest snapshot before merge', {
    cartCount: guestCartSnapshot.length,
    wishlistCount: guestWishlistSnapshot.length,
  })

  const result = {
    stale: false,
    cart: null,
    wishlist: null,
    cartFailed: false,
    wishlistFailed: false,
    cartError: '',
    wishlistError: '',
    mergedCartCount: 0,
    mergedWishlistCount: 0,
    skippedCartItems: [],
    skippedWishlistItems: [],
  }

  if (isStale()) {
    result.stale = true
    return result
  }

  const [cartOutcome, wishOutcome] = await Promise.allSettled([
    guestCartSnapshot.length > 0
      ? mergeGuestCart(guestCartSnapshot)
      : fetchCart(),
    guestWishlistSnapshot.length > 0
      ? mergeGuestWishlist(guestWishlistSnapshot)
      : fetchWishlist(),
  ])

  // Ignore stale responses if the user logged out or switched accounts mid-flight
  if (isStale()) {
    result.stale = true
    devLog('Discarded stale merge response after auth change', {})
    return result
  }

  // --- Independent Cart result handling ---
  if (cartOutcome.status === 'fulfilled') {
    const payload = cartOutcome.value?.data || {}
    result.cart = payload.cart || null
    result.mergedCartCount = Number(payload.mergedCount || 0)
    result.skippedCartItems = payload.skippedItems || []

    if (guestCartSnapshot.length > 0) {
      devLog('Cart merge response', {
        mergedCount: result.mergedCartCount,
        skippedCount: result.skippedCartItems.length,
      })

      const mergedKeys = new Set(
        (payload.mergedKeys || []).map((k) => String(k).trim()),
      )
      const remaining = removeConfirmedEntries(
        guestCartSnapshot,
        mergedKeys,
        true,
      )
      if (!isStale()) {
        if (remaining.length === 0) {
          clearGuestCartStorage()
          devLog('Guest cart cleared after verified merge', {})
        } else {
          // Keep ONLY unmerged items so data is NEVER silently lost
          writeGuestCart(remaining)
          devLog('Preserved unmerged guest cart items', {
            remainingCount: remaining.length,
          })
        }
      }

      // Fetch final authoritative cart after merge
      try {
        const finalCartRes = await fetchCart()
        if (isStale()) {
          result.stale = true
          return result
        }
        if (finalCartRes?.data?.cart) {
          result.cart = finalCartRes.data.cart
        }
      } catch {
        // Keep merge response cart if follow-up fetch blips
      }
    }
  } else {
    result.cartFailed = guestCartSnapshot.length > 0
    result.cartError = extractApiError(
      cartOutcome.reason,
      'Unable to synchronize your cart.',
    )
    devLog('Cart merge failed — guest cart preserved', {
      error: result.cartError,
    })
  }

  if (isStale()) {
    result.stale = true
    return result
  }

  // --- Independent Wishlist result handling ---
  if (wishOutcome.status === 'fulfilled') {
    const payload = wishOutcome.value?.data || {}
    result.wishlist = payload.wishlist || null
    result.mergedWishlistCount = Number(payload.mergedCount || 0)
    result.skippedWishlistItems = payload.skippedItems || []

    if (guestWishlistSnapshot.length > 0) {
      devLog('Wishlist merge response', {
        mergedCount: result.mergedWishlistCount,
        alreadySavedCount: Number(payload.alreadySavedCount || 0),
        skippedCount: result.skippedWishlistItems.length,
      })

      const mergedKeys = new Set(
        (payload.mergedKeys || []).map((k) => String(k).trim()),
      )
      const remaining = removeConfirmedEntries(
        guestWishlistSnapshot,
        mergedKeys,
        false,
      )
      if (!isStale()) {
        if (remaining.length === 0) {
          clearGuestWishlistStorage()
          devLog('Guest wishlist cleared after verified merge', {})
        } else {
          writeGuestWishlist(remaining)
          devLog('Preserved unmerged guest wishlist items', {
            remainingCount: remaining.length,
          })
        }
      }

      // Fetch final authoritative wishlist after merge
      try {
        const finalWishRes = await fetchWishlist()
        if (isStale()) {
          result.stale = true
          return result
        }
        if (finalWishRes?.data?.wishlist) {
          result.wishlist = finalWishRes.data.wishlist
        }
      } catch {
        // Keep merge response wishlist if follow-up fetch blips
      }
    }
  } else {
    result.wishlistFailed = guestWishlistSnapshot.length > 0
    result.wishlistError = extractApiError(
      wishOutcome.reason,
      'Unable to synchronize your wishlist.',
    )
    devLog('Wishlist merge failed — guest wishlist preserved', {
      error: result.wishlistError,
    })
  }

  return result
}
