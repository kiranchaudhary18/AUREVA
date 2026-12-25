import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { extractApiError } from '../../../services/api'
import { fetchProducts } from '../../../services/productService'
import { normalizeProduct } from '../../../utils/apiAdapters'
import {
  getRoomProductCategory,
  rankProductsByPreferences,
} from '../constants/roomProductMapping'

/**
 * Loads real MongoDB products on demand per room category using the existing
 * `fetchProducts` service. Caches responses by categorySlug to avoid redundant
 * API calls when switching rooms back and forth.
 */
export function useRoomProducts({
  roomId = 'living-room',
  preferences = {},
  enabled = false,
} = {}) {
  const roomMeta = getRoomProductCategory(roomId)
  const categorySlug = roomMeta.categorySlug
  const cacheRef = useRef(new Map())

  const [rawProducts, setRawProducts] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const retry = useCallback(() => {
    cacheRef.current.delete(categorySlug)
    setReloadTick((n) => n + 1)
  }, [categorySlug])

  useEffect(() => {
    if (!enabled) return undefined

    const cached = cacheRef.current.get(categorySlug)
    if (cached) {
      setRawProducts(cached)
      setIsLoading(false)
      setError('')
      return undefined
    }

    const controller = new AbortController()
    let active = true

    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const res = await fetchProducts(
          { page: 1, limit: 12, category: categorySlug },
          { signal: controller.signal },
        )
        if (!active) return
        const apiList = Array.isArray(res?.data?.products) ? res.data.products : []
        const normalized = apiList.map(normalizeProduct).filter(Boolean)
        cacheRef.current.set(categorySlug, normalized)
        setRawProducts(normalized)
      } catch (err) {
        if (!active || err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
          return
        }
        setError(
          extractApiError(err, 'Unable to load products for this room right now.'),
        )
        setRawProducts([])
      } finally {
        if (active) setIsLoading(false)
      }
    }

    load()
    return () => {
      active = false
      controller.abort()
    }
  }, [categorySlug, enabled, reloadTick])

  const ranked = useMemo(
    () => rankProductsByPreferences(rawProducts, preferences, roomMeta.roomId),
    [rawProducts, preferences, roomMeta.roomId],
  )

  return {
    roomMeta,
    items: ranked.items,
    exactMatchCount: ranked.exactMatchCount,
    usedFallbackAlternatives: ranked.usedFallbackAlternatives,
    consultantNote: ranked.consultantNote,
    isLoading,
    error,
    retry,
  }
}
