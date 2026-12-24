import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { PROMOTIONAL_OFFERS } from '../data/offers'
import { useActiveOffer } from '../hooks/useActiveOffer'
import { fetchFeaturedOffers } from '../services/offerService'
import { normalizeOffer } from '../utils/apiAdapters'

export const OfferContext = createContext(null)

/**
 * Manages product-specific promotional campaign eligibility and popup visibility.
 * Fetches active offers from GET /api/offers/featured and falls back cleanly
 * to local campaign fixtures when the backend has no active offers or is offline.
 */
export function OfferProvider({ children, offers: offersProp }) {
  const [remoteOffers, setRemoteOffers] = useState(null)
  const hasEvaluatedPageLoadRef = useRef(false)
  const [isPopupOpen, setIsPopupOpen] = useState(false)

  useEffect(() => {
    if (offersProp) return undefined
    const controller = new AbortController()
    let active = true

    async function loadOffers() {
      try {
        const res = await fetchFeaturedOffers(6, { signal: controller.signal })
        if (!active) return
        const apiList = res?.data?.offers
        if (Array.isArray(apiList) && apiList.length > 0) {
          setRemoteOffers(apiList.map(normalizeOffer).filter(Boolean))
        } else {
          setRemoteOffers([])
        }
      } catch {
        // Fallback to local promotional data if backend is unavailable
        if (active) setRemoteOffers(PROMOTIONAL_OFFERS)
      }
    }

    loadOffers()
    return () => {
      active = false
      controller.abort()
    }
  }, [offersProp])

  const candidateOffers = useMemo(() => {
    if (offersProp) return offersProp
    if (remoteOffers === null) return []
    return remoteOffers.length > 0 ? remoteOffers : PROMOTIONAL_OFFERS
  }, [offersProp, remoteOffers])

  const { activeOffer, activeOffers } = useActiveOffer(candidateOffers)

  useEffect(() => {
    if (activeOffers.length === 0) {
      setIsPopupOpen(false)
      return
    }

    if (hasEvaluatedPageLoadRef.current) return
    hasEvaluatedPageLoadRef.current = true
    setIsPopupOpen(true)
  }, [activeOffers.length])

  const dismissOffer = useCallback(() => {
    setIsPopupOpen(false)
  }, [])

  const openOffersPopup = useCallback(() => {
    if (activeOffers.length > 0) {
      setIsPopupOpen(true)
    }
  }, [activeOffers.length])

  const value = useMemo(
    () => ({
      activeOffers,
      activeOffer,
      isPopupOpen,
      setIsPopupOpen,
      dismissOffer,
      openOffersPopup,
    }),
    [activeOffers, activeOffer, isPopupOpen, dismissOffer, openOffersPopup],
  )

  return <OfferContext.Provider value={value}>{children}</OfferContext.Provider>
}
