import { useCallback, useEffect, useRef, useState } from 'react'
import { extractApiError } from '../../../services/api'
import { fetchProductBySlug } from '../../../services/productService'
import { normalizeProduct } from '../../../utils/apiAdapters'

/**
 * Fetches authoritative live product details from GET /api/products/:slug
 * for a selected 3D furniture asset. Never invents prices, ratings, or stock.
 */
export function useExploreProduct(asset) {
  const slug = asset?.productSlug || null
  const cacheRef = useRef(new Map())

  const [product, setProduct] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const retry = useCallback(() => {
    if (slug) cacheRef.current.delete(slug)
    setReloadTick((n) => n + 1)
  }, [slug])

  useEffect(() => {
    if (!slug) {
      setProduct(null)
      setIsLoading(false)
      setError('')
      return undefined
    }

    const cached = cacheRef.current.get(slug)
    if (cached) {
      setProduct(cached)
      setIsLoading(false)
      setError('')
      return undefined
    }

    const controller = new AbortController()
    let active = true

    async function loadProduct() {
      setIsLoading(true)
      setError('')
      setProduct(null)
      try {
        const res = await fetchProductBySlug(slug, { signal: controller.signal })
        if (!active) return
        const raw = res?.data?.product
        if (!raw) {
          throw new Error('This product is currently unavailable.')
        }
        const normalized = normalizeProduct(raw)
        if (normalized) {
          cacheRef.current.set(slug, normalized)
          setProduct(normalized)
        } else {
          setError('Unable to display product details right now.')
        }
      } catch (err) {
        if (!active || err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
          return
        }
        setError(
          extractApiError(
            err,
            'This product is currently unavailable or could not be loaded.',
          ),
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadProduct()
    return () => {
      active = false
      controller.abort()
    }
  }, [slug, reloadTick])

  return {
    product,
    isLoading,
    error,
    isDisplayOnly: Boolean(asset && !slug),
    retry,
  }
}
