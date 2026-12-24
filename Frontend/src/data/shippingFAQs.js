import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from './coupons'
import {
  DELIVERY_OPTIONS,
  EXPRESS_DELIVERY_SURCHARGE,
  calculateDeliveryCharge,
} from './deliveryOptions'
import { formatINR } from '../utils/formatCurrency'

const standardOption = DELIVERY_OPTIONS.find((option) => option.id === 'standard')
const expressOption = DELIVERY_OPTIONS.find((option) => option.id === 'express')

const thresholdLabel = formatINR(FREE_SHIPPING_THRESHOLD)
const standardFeeLabel = formatINR(STANDARD_SHIPPING_FEE)
const expressSurchargeLabel = formatINR(EXPRESS_DELIVERY_SURCHARGE)
const expressAboveLabel = formatINR(
  calculateDeliveryCharge('express', FREE_SHIPPING_THRESHOLD),
)
const expressBelowLabel = formatINR(
  calculateDeliveryCharge('express', Math.max(1, FREE_SHIPPING_THRESHOLD - 1)),
)

export const SHIPPING_FAQS = [
  {
    id: 'delivery-time',
    question: 'How long does delivery take?',
    answer: `Delivery estimates vary based on the selected method and destination. Our checkout configuration currently displays ${standardOption?.estimate || 'an estimate during checkout'} for Standard Delivery${expressOption ? ` and ${expressOption.estimate} for Express Delivery` : ''}. These figures are indicative estimates rather than guaranteed delivery dates.`,
  },
  {
    id: 'shipping-charges',
    question: 'How are shipping charges calculated?',
    answer: `Charges are calculated from your order subtotal and chosen delivery method during checkout. Standard Delivery is free on order subtotals of ${thresholdLabel} or above, and ${standardFeeLabel} below ${thresholdLabel}. The final applicable amount is always shown clearly before you place an order.`,
  },
  {
    id: 'change-address',
    question: 'Can I change my delivery address after ordering?',
    answer:
      'Self-service address edits are not currently available after an order has been placed. Please contact our team via the Contact page with your order reference as soon as possible to check whether an update can still be coordinated.',
  },
  {
    id: 'track-order',
    question: 'How can I track my order?',
    answer:
      'Real-time courier tracking is not currently active on this storefront. You can still review saved order details and status summaries inside the My Orders section of your AUREVA account, and live tracking updates will appear there once supported.',
  },
  {
    id: 'pin-code',
    question: 'Do you deliver to my PIN code?',
    answer:
      'We do not currently offer a live PIN code serviceability checker. Delivery availability may vary depending on destination and product type, so please review available options during checkout or reach out to our team through the Contact page to inquire about your area.',
  },
  {
    id: 'damaged-furniture',
    question: 'What should I do if my furniture arrives damaged?',
    answer:
      'Please document any visible packaging or product damage with clear photographs and retain the packaging where feasible. Contact AUREVA support with your order reference and photos so our team can advise on next steps.',
  },
  {
    id: 'assembly',
    question: 'Is furniture assembly included with delivery?',
    answer:
      'Universal assembly or installation is not guaranteed with every delivery. Requirements vary by furniture piece and destination—please check individual product specifications and reach out to our team before ordering if you need clarification.',
  },
  {
    id: 'express-delivery',
    question: 'Can I request express delivery?',
    answer: expressOption
      ? `Yes, Express Delivery (${expressOption.estimate}) is configured as a selectable option during checkout. It applies a ${expressSurchargeLabel} surcharge on top of the applicable Standard Delivery charge—totaling ${expressAboveLabel} on orders of ${thresholdLabel} or above, or ${expressBelowLabel} below ${thresholdLabel}. Actual availability may vary by destination and item.`
      : 'Express Delivery is not currently configured as a checkout option. Please contact our team through the Contact page if you have a time-sensitive inquiry.',
  },
]
