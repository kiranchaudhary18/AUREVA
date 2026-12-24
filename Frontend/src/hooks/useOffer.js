import { useContext } from 'react'
import { OfferContext } from '../context/OfferContext'

export function useOffer() {
  const context = useContext(OfferContext)
  if (!context) {
    throw new Error('useOffer must be used within an OfferProvider')
  }
  return context
}
