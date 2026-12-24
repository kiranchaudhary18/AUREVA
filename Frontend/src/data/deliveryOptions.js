import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from './coupons'

/**
 * Configurable delivery method rules for Checkout.
 * Reuses FREE_SHIPPING_THRESHOLD and STANDARD_SHIPPING_FEE from coupons.js.
 */
export const EXPRESS_DELIVERY_SURCHARGE = 2499

export const DELIVERY_OPTIONS = [
  {
    id: 'standard',
    label: 'Standard Delivery',
    estimate: 'Estimated 7–14 business days',
    description: 'Scheduled white-glove transport with careful doorstep or room-of-choice placement.',
  },
  {
    id: 'express',
    label: 'Express Delivery',
    estimate: 'Estimated 3–5 business days',
    description: 'Priority dispatch and expedited carrier handling for faster delivery.',
  },
]

export function calculateDeliveryCharge(optionId, subtotal) {
  if (subtotal <= 0) return 0

  const baseStandardFee =
    subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE

  if (optionId === 'express') {
    return baseStandardFee + EXPRESS_DELIVERY_SURCHARGE
  }

  return baseStandardFee
}

export function getDeliveryOptionById(optionId) {
  return (
    DELIVERY_OPTIONS.find((option) => option.id === optionId) ||
    DELIVERY_OPTIONS[0]
  )
}

export const EMPTY_ADDRESS = {
  fullName: '',
  email: '',
  phone: '',
  building: '',
  street: '',
  landmark: '',
  city: '',
  state: '',
  pinCode: '',
  country: 'India',
}

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]
