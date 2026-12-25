import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { extractApiError } from '../../../services/api'
import { fetchProductBySlug } from '../../../services/productService'
import { normalizeProduct } from '../../../utils/apiAdapters'
import { ROOM_NAV_ORDER } from '../constants/roomCameraConfig'
import {
  DREAM_HOME_STORAGE_KEY,
  parseStoredDreamHomePayload,
  serializeDreamHomePayload,
} from '../constants/dreamHomeConfig'

export { DREAM_HOME_STORAGE_KEY }

const VALID_ROOM_IDS = new Set(ROOM_NAV_ORDER)

const DreamHomeCollectionContext = createContext(null)

export function buildDreamHomeEntryKey({
  productSlug,
  productId,
  selectedVariantId = null,
  selectedColor = '',
  selectedMaterial = '',
}) {
  return [
    String(productSlug || productId || '').trim().toLowerCase(),
    String(selectedVariantId || '').trim(),
    String(selectedColor || '').trim().toLowerCase(),
    String(selectedMaterial || '').trim().toLowerCase(),
  ].join('::')
}

function sanitizeStoredItems(rawList) {
  if (!Array.isArray(rawList)) return []
  const seen = new Set()
  const valid = []

  for (const raw of rawList) {
    if (!raw || typeof raw !== 'object') continue
    const productSlug = String(raw.productSlug || '').trim()
    const productId = String(raw.productId || '').trim()
    if (!productSlug && !productId) continue

    const roomId = VALID_ROOM_IDS.has(raw.roomId) ? raw.roomId : 'living-room'
    const selectedVariantId = raw.selectedVariantId
      ? String(raw.selectedVariantId).trim()
      : null
    const selectedColor = String(raw.selectedColor || '').trim().slice(0, 80)
    const selectedMaterial = String(raw.selectedMaterial || '').trim().slice(0, 120)
    const quantity = Math.max(1, Math.min(20, Math.floor(Number(raw.quantity) || 1)))

    const entryKey = buildDreamHomeEntryKey({
      productSlug,
      productId,
      selectedVariantId,
      selectedColor,
      selectedMaterial,
    })

    if (seen.has(entryKey)) continue
    seen.add(entryKey)

    // Strictly NEVER store trusted prices, stock counts, or sensitive info
    valid.push({
      entryKey,
      productId,
      productSlug,
      roomId,
      selectedVariantId,
      selectedColor,
      selectedMaterial,
      quantity,
      addedAt: typeof raw.addedAt === 'string' ? raw.addedAt : new Date().toISOString(),
    })
  }

  return valid
}

function readStoredCollection() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(DREAM_HOME_STORAGE_KEY)
    if (!raw) return []
    return sanitizeStoredItems(parseStoredDreamHomePayload(JSON.parse(raw)))
  } catch {
    return []
  }
}

function writeStoredCollection(items) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      DREAM_HOME_STORAGE_KEY,
      JSON.stringify(serializeDreamHomePayload(items)),
    )
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function DreamHomeCollectionProvider({ children }) {
  const [items, setItems] = useState(() => readStoredCollection())
  const [liveProducts, setLiveProducts] = useState({})
  const [productErrors, setProductErrors] = useState({})
  const [isHydrating, setIsHydrating] = useState(false)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    writeStoredCollection(items)
  }, [items])

  /**
   * Fetches authoritative current product data (price, stock, image, variants)
   * directly from GET /api/products/:slug. Never trusts localStorage prices.
   */
  const refreshLiveProducts = useCallback(
    async (slugsOverride) => {
      const targetSlugs = Array.from(
        new Set(
          (slugsOverride || items.map((i) => i.productSlug || i.productId)).filter(
            Boolean,
          ),
        ),
      )
      if (targetSlugs.length === 0) return {}

      setIsHydrating(true)
      const nextProducts = {}
      const nextErrors = {}

      await Promise.allSettled(
        targetSlugs.map(async (slug) => {
          try {
            const res = await fetchProductBySlug(slug)
            const raw = res?.data?.product
            const normalized = raw ? normalizeProduct(raw) : null
            if (!normalized) {
              nextErrors[slug] = 'Product unavailable'
            } else {
              nextProducts[slug] = normalized
            }
          } catch (err) {
            nextErrors[slug] = extractApiError(err, 'Unable to load current price')
          }
        }),
      )

      if (mountedRef.current) {
        setLiveProducts((prev) => ({ ...prev, ...nextProducts }))
        setProductErrors((prev) => {
          const updated = { ...prev }
          for (const slug of targetSlugs) {
            if (nextProducts[slug]) delete updated[slug]
            else if (nextErrors[slug]) updated[slug] = nextErrors[slug]
          }
          return updated
        })
        setIsHydrating(false)
      }

      return { products: nextProducts, errors: nextErrors }
    },
    [items],
  )

  const addItem = useCallback(
    ({
      productId,
      productSlug,
      roomId = 'living-room',
      selectedVariantId = null,
      selectedColor = '',
      selectedMaterial = '',
      quantity = 1,
      liveProduct = null,
    }) => {
      const slug = String(productSlug || '').trim()
      const pid = String(productId || '').trim()
      if (!slug && !pid) return { ok: false, reason: 'invalid_product' }

      const safeRoomId = VALID_ROOM_IDS.has(roomId) ? roomId : 'living-room'
      const safeQty = Math.max(1, Math.min(20, Math.floor(Number(quantity) || 1)))
      const entryKey = buildDreamHomeEntryKey({
        productSlug: slug,
        productId: pid,
        selectedVariantId,
        selectedColor,
        selectedMaterial,
      })

      let updatedExisting = false
      setItems((prev) => {
        const idx = prev.findIndex((entry) => entry.entryKey === entryKey)
        if (idx >= 0) {
          updatedExisting = true
          return prev.map((entry, i) =>
            i === idx
              ? {
                  ...entry,
                  quantity: Math.min(20, entry.quantity + safeQty),
                  roomId: safeRoomId,
                }
              : entry,
          )
        }
        return [
          ...prev,
          {
            entryKey,
            productId: pid,
            productSlug: slug,
            roomId: safeRoomId,
            selectedVariantId: selectedVariantId || null,
            selectedColor: String(selectedColor || '').trim(),
            selectedMaterial: String(selectedMaterial || '').trim(),
            quantity: safeQty,
            addedAt: new Date().toISOString(),
          },
        ]
      })

      if (liveProduct && slug) {
        setLiveProducts((prev) => ({ ...prev, [slug]: liveProduct }))
      }

      return { ok: true, entryKey, updatedExisting }
    },
    [],
  )

  const removeItem = useCallback((entryKey) => {
    setItems((prev) => prev.filter((item) => item.entryKey !== entryKey))
  }, [])

  const updateQuantity = useCallback((entryKey, nextQuantity) => {
    const clamped = Math.max(1, Math.min(20, Math.floor(Number(nextQuantity) || 1)))
    setItems((prev) =>
      prev.map((item) =>
        item.entryKey === entryKey ? { ...item, quantity: clamped } : item,
      ),
    )
  }, [])

  const updateVariant = useCallback(
    (entryKey, { selectedVariantId = null, selectedColor, selectedMaterial }) => {
      setItems((prev) => {
        const target = prev.find((item) => item.entryKey === entryKey)
        if (!target) return prev

        const nextColor =
          selectedColor !== undefined ? String(selectedColor || '').trim() : target.selectedColor
        const nextMaterial =
          selectedMaterial !== undefined
            ? String(selectedMaterial || '').trim()
            : target.selectedMaterial
        const nextVariantId =
          selectedVariantId !== undefined ? selectedVariantId : target.selectedVariantId

        const nextKey = buildDreamHomeEntryKey({
          productSlug: target.productSlug,
          productId: target.productId,
          selectedVariantId: nextVariantId,
          selectedColor: nextColor,
          selectedMaterial: nextMaterial,
        })

        // If switching into an already-existing variant entry, merge quantities cleanly
        const collision = prev.find(
          (item) => item.entryKey === nextKey && item.entryKey !== entryKey,
        )
        if (collision) {
          return prev
            .filter((item) => item.entryKey !== entryKey)
            .map((item) =>
              item.entryKey === nextKey
                ? { ...item, quantity: Math.min(20, item.quantity + target.quantity) }
                : item,
            )
        }

        return prev.map((item) =>
          item.entryKey === entryKey
            ? {
                ...item,
                entryKey: nextKey,
                selectedVariantId: nextVariantId,
                selectedColor: nextColor,
                selectedMaterial: nextMaterial,
              }
            : item,
        )
      })
    },
    [],
  )

  const clearCollection = useCallback(() => {
    setItems([])
  }, [])

  const totalProducts = items.length
  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + Math.max(1, Number(item.quantity) || 1), 0),
    [items],
  )

  const value = useMemo(
    () => ({
      items,
      liveProducts,
      productErrors,
      isHydrating,
      totalProducts,
      totalQuantity,
      addItem,
      removeItem,
      updateQuantity,
      updateVariant,
      clearCollection,
      refreshLiveProducts,
    }),
    [
      items,
      liveProducts,
      productErrors,
      isHydrating,
      totalProducts,
      totalQuantity,
      addItem,
      removeItem,
      updateQuantity,
      updateVariant,
      clearCollection,
      refreshLiveProducts,
    ],
  )

  return (
    <DreamHomeCollectionContext.Provider value={value}>
      {children}
    </DreamHomeCollectionContext.Provider>
  )
}

export function useDreamHomeCollection() {
  const ctx = useContext(DreamHomeCollectionContext)
  if (!ctx) {
    throw new Error(
      'useDreamHomeCollection must be used within DreamHomeCollectionProvider',
    )
  }
  return ctx
}
