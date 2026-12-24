import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from './coupons'
import {
  DELIVERY_OPTIONS,
  EXPRESS_DELIVERY_SURCHARGE,
  calculateDeliveryCharge,
} from './deliveryOptions'
import { formatINR } from '../utils/formatCurrency'

/**
 * Centralized Shipping & Delivery page content.
 * Delivery options, estimates, and charges are derived directly from
 * coupons.js and deliveryOptions.js so this page always stays aligned with Checkout.
 */

export const SHIPPING_OVERVIEW_ITEMS = [
  {
    id: 'processing',
    iconKey: 'package',
    title: 'Order Processing',
    description:
      'Every order requires preparation and processing before dispatch. Actual processing timelines depend on the selected pieces and order details, and should be confirmed once your order is reviewed rather than treated as guaranteed in advance.',
  },
  {
    id: 'dispatch',
    iconKey: 'truck',
    title: 'Shipping & Dispatch',
    description:
      'Available delivery methods, indicative dispatch windows, and applicable delivery charges are presented transparently during checkout before you place your order.',
  },
  {
    id: 'updates',
    iconKey: 'bell',
    title: 'Delivery Updates',
    description:
      'Once live order tracking is supported, you will be able to view status updates directly from your AUREVA account. In the meantime, saved demo orders remain accessible under My Orders.',
  },
]

export const DELIVERY_TIMELINE_STEPS = [
  {
    step: '01',
    title: 'Order Confirmed',
    description: 'Your order details and selected delivery preferences are received.',
  },
  {
    step: '02',
    title: 'Order Processing',
    description: 'Your furniture selection is reviewed and prepared for dispatch.',
  },
  {
    step: '03',
    title: 'Dispatched',
    description: 'The prepared order is handed over to our delivery partner.',
  },
  {
    step: '04',
    title: 'Delivered',
    description: 'Your furniture arrives at the confirmed delivery destination.',
  },
]

export function getDeliveryChargeRows() {
  const thresholdLabel = formatINR(FREE_SHIPPING_THRESHOLD)
  const standardFeeLabel = formatINR(STANDARD_SHIPPING_FEE)
  const expressAboveThreshold = formatINR(
    calculateDeliveryCharge('express', FREE_SHIPPING_THRESHOLD),
  )
  const expressBelowThreshold = formatINR(
    calculateDeliveryCharge('express', Math.max(1, FREE_SHIPPING_THRESHOLD - 1)),
  )
  const surchargeLabel = formatINR(EXPRESS_DELIVERY_SURCHARGE)

  return DELIVERY_OPTIONS.map((option) => {
    const isExpress = option.id === 'express'

    return {
      id: option.id,
      type: option.label,
      description: option.description,
      estimatedTime:
        option.estimate || 'Delivery estimate will be shared during checkout.',
      chargesSummary: isExpress
        ? `${expressAboveThreshold} on orders of ${thresholdLabel} or above`
        : `Free on orders of ${thresholdLabel} or above`,
      chargesDetail: isExpress
        ? `${expressBelowThreshold} below ${thresholdLabel} (includes ${surchargeLabel} express surcharge)`
        : `${standardFeeLabel} below ${thresholdLabel}`,
    }
  })
}

export const DELIVERY_PREPARATION_ITEMS = [
  {
    id: 'before',
    iconKey: 'clipboard',
    title: 'Before Delivery',
    points: [
      'Ensure your delivery address, flat or house number, and PIN code are entered accurately during checkout.',
      'Keep your mobile number and email address updated so delivery communication can reach you.',
      'Review the delivery method and order summary shared with your order confirmation.',
    ],
  },
  {
    id: 'during',
    iconKey: 'home',
    title: 'At the Time of Delivery',
    points: [
      'Please make sure you or an authorized recipient is available at the address to receive the order.',
      'Check the outer packaging condition at handover whenever possible before signing or confirming receipt.',
    ],
  },
  {
    id: 'large-items',
    iconKey: 'ruler',
    title: 'Large Furniture Items',
    points: [
      'Measure doorways, hallways, staircases, turns, and lift dimensions in advance to ensure clear access.',
      'Review product dimensions on each product page carefully before placing your order.',
      'Assembly or installation availability varies by product and is not guaranteed as standard—please contact our team for clarification before ordering.',
    ],
  },
  {
    id: 'damaged',
    iconKey: 'shield',
    title: 'Damaged or Missing Items',
    points: [
      'If packaging appears damaged or items seem missing upon arrival, take clear photos to document the condition.',
      'Reach out through our Contact page with your order reference and documentation so our support team can review next steps.',
      'Specific inspection, return, or replacement terms will be guided by our support team until a formal policy is finalized.',
    ],
  },
]

export const IMPORTANT_DELIVERY_NOTES = [
  {
    id: 'accuracy',
    title: 'Delivery Address Accuracy',
    description:
      'Orders are directed to the address submitted during checkout. Double-checking building details, landmarks, city, state, and PIN code helps avoid avoidable delays.',
  },
  {
    id: 'changes',
    title: 'Changes to Delivery Address',
    description:
      'Address changes cannot be modified automatically once an order is placed. If you need to update a delivery address, please contact AUREVA support promptly for guidance on whether changes are still possible.',
  },
  {
    id: 'delays',
    title: 'Delivery Delays',
    description:
      'Indicative timelines shown at checkout are estimates rather than guaranteed delivery dates. Unforeseen logistics constraints, weather, regional holidays, or item preparation needs may affect arrival times.',
  },
  {
    id: 'attempts',
    title: 'Unsuccessful Delivery Attempts',
    description:
      'If nobody is available to receive a scheduled delivery, re-delivery arrangements or additional handling procedures may apply. Contact our support team for assistance if a delivery attempt is missed.',
  },
  {
    id: 'large-receiving',
    title: 'Receiving Large Furniture Products',
    description:
      'Bulky pieces such as sofas, beds, dining tables, and wardrobes require adequate access pathways. Customers are encouraged to confirm clearance and check with support regarding any special handling requirements.',
  },
  {
    id: 'inspection',
    title: 'Product Inspection After Delivery',
    description:
      'We encourage checking your delivered pieces for visible condition or completeness after receipt and noting any concerns with photographs. For formal resolution procedures, please contact AUREVA support.',
  },
]
