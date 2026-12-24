import { useMemo } from 'react'
import { PROMOTIONAL_OFFERS } from '../data/offers'

/**
 * Safely parses an offer date value into a timestamp (ms).
 * - Returns `null` when missing/empty (unbounded).
 * - Returns `NaN` when a non-empty value cannot be parsed (treated as invalid/ineligible).
 */
export function parseOfferDate(value) {
  if (value === null || value === undefined || value === '') return null
  if (value instanceof Date) return value.getTime()
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? NaN : parsed
}

/**
 * Checks whether a single campaign is currently active and within its validity window.
 * Never throws on malformed or missing fields.
 */
export function isOfferActive(offer, now = Date.now()) {
  if (!offer || typeof offer !== 'object') return false
  if (offer.isActive !== true) return false

  const startMs = parseOfferDate(offer.startDate)
  const endMs = parseOfferDate(offer.endDate)

  // Non-empty invalid dates disqualify the campaign so typos never activate it
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return false

  // Misconfigured reversed date window disqualifies the campaign
  if (startMs !== null && endMs !== null && startMs > endMs) return false

  const nowMs = now instanceof Date ? now.getTime() : Number(now)
  if (Number.isNaN(nowMs)) return false

  if (startMs !== null && nowMs < startMs) return false
  if (endMs !== null && nowMs > endMs) return false

  return true
}

/**
 * Filters eligible active campaigns and sorts them by priority.
 * Lower numeric priority wins first (priority 1 beats priority 2).
 */
export function getActiveOffers(offers = PROMOTIONAL_OFFERS, now = Date.now()) {
  if (!Array.isArray(offers)) return []
  return offers
    .filter((offer) => isOfferActive(offer, now))
    .sort((a, b) => {
      const priorityA = Number.isFinite(a?.priority) ? a.priority : Number.POSITIVE_INFINITY
      const priorityB = Number.isFinite(b?.priority) ? b.priority : Number.POSITIVE_INFINITY
      return priorityA - priorityB
    })
}

/**
 * Returns the single highest-priority active offer, or null if none qualify.
 */
export function getHighestPriorityOffer(offers = PROMOTIONAL_OFFERS, now = Date.now()) {
  const active = getActiveOffers(offers, now)
  return active.length > 0 ? active[0] : null
}

/**
 * React hook returning the currently eligible active offers and highest-priority offer.
 * Pure campaign eligibility logic — no UI or popup rendering state lives here.
 */
export function useActiveOffer(offers = PROMOTIONAL_OFFERS, referenceTime = null) {
  return useMemo(() => {
    const now = referenceTime ?? Date.now()
    const activeOffers = getActiveOffers(offers, now)
    return {
      activeOffers,
      activeOffer: activeOffers[0] || null,
    }
  }, [offers, referenceTime])
}
