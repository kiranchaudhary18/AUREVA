/**
 * Centralized Return, Exchange & Refund information for AUREVA – Furniture & Living.
 *
 * Unconfirmed commercial terms stay `null` in POLICY_CONFIG until finalized by the business.
 * UI copy must never present placeholder figures as confirmed AUREVA policy.
 */

export const POLICY_CONFIG = {
  returnWindowDays: null,
  restockingFee: null,
  pickupCharge: null,
  returnShippingFee: null,
  refundTimelineBusinessDays: null,
  reportingDeadline: null,
  exchangeAvailabilityConfirmed: false,
}

export const RETURNS_BLOCKS = [
  {
    id: 'when-to-request',
    iconKey: 'calendar',
    title: 'When You Can Request a Return',
    description: POLICY_CONFIG.returnWindowDays
      ? `Return requests may be submitted within ${POLICY_CONFIG.returnWindowDays} days of delivery, subject to eligibility review.`
      : 'Return eligibility windows depend on the product type and order specifics. Please contact our support team to confirm return eligibility and applicable conditions for your order.',
  },
  {
    id: 'how-to-initiate',
    iconKey: 'mail',
    title: 'How to Initiate a Return Request',
    description:
      'Reach out through our Contact page with your order reference, the item name, and a brief reason for your request. Submitting an inquiry starts a review rather than an automatic return approval.',
  },
  {
    id: 'condition-packaging',
    iconKey: 'package',
    title: 'Product Condition & Packaging',
    description:
      'We recommend keeping furniture in its original condition and retaining original packaging where possible until your request has been reviewed. Our team will share any specific condition or packaging requirements applicable to your item.',
  },
  {
    id: 'after-review',
    iconKey: 'clipboard',
    title: 'After Your Request Is Reviewed',
    description:
      'Our support team evaluates the order details, product category, and condition information provided. Fees, pickup arrangements, or return shipping responsibilities—if applicable—will be communicated clearly during this review.',
  },
  {
    id: 'further-instructions',
    iconKey: 'message',
    title: 'Receiving Next Instructions',
    description:
      'Once your request has been reviewed, our team will follow up with confirmation and step-by-step instructions covering any approved handover, inspection, or next actions.',
  },
]

export const EXCHANGES_BLOCKS = [
  {
    id: 'exchange-process',
    number: '01',
    title: 'Exchange Request Process',
    description:
      'If you would like to request an exchange, contact our support team with your order reference, the piece you received, and the alternative item or variant you have in mind.',
  },
  {
    id: 'exchange-review',
    number: '02',
    title: 'Inspection & Eligibility Review',
    description:
      'Every exchange inquiry is reviewed individually based on the product condition, category, and order details. Please contact support to confirm whether your order qualifies for an exchange.',
  },
  {
    id: 'replacement-availability',
    number: '03',
    title: 'Replacement Product Availability',
    description:
      'Exchanges depend on current stock and availability of the requested piece or variant. We cannot guarantee replacement availability in advance of reviewing your request.',
  },
  {
    id: 'unavailable-replacement',
    number: '04',
    title: 'If the Replacement Is Unavailable',
    description:
      'When a requested exchange item is not available, our support team will discuss the alternative options applicable to your order so you can decide how you would like to proceed.',
  },
  {
    id: 'exchange-instructions',
    number: '05',
    title: 'Receiving Exchange Instructions',
    description:
      'Following review and confirmation, our team will share clear instructions covering any approved next steps, scheduling considerations, or applicable charges before anything proceeds.',
  },
]

export const DAMAGED_GUIDANCE_STEPS = [
  {
    id: 'explain-issue',
    number: '01',
    title: 'Explain the Issue Clearly',
    description:
      'Share a short description of the damage, defect, or discrepancy you noticed so our team can understand the situation promptly.',
  },
  {
    id: 'order-details',
    number: '02',
    title: 'Share Relevant Order Details',
    description:
      'Include your order reference, the product name, and the variant details associated with your delivery.',
  },
  {
    id: 'provide-photos',
    number: '03',
    title: 'Provide Clear Photographs',
    description:
      'Where applicable, take well-lit photos showing the issue as well as the outer packaging and labels to help support your review.',
  },
  {
    id: 'wait-instructions',
    number: '04',
    title: 'Wait for Support Instructions',
    description:
      'Please hold onto the item and packaging where feasible until our support team reviews the details and shares recommended next steps.',
  },
]

export const PROCESS_TIMELINE_STEPS = [
  {
    id: 'contact',
    step: '01',
    iconKey: 'mail',
    title: 'Contact Us',
    description: 'Reach out with your order details.',
  },
  {
    id: 'review',
    step: '02',
    iconKey: 'search',
    title: 'Request Review',
    description: 'Our team reviews your request.',
  },
  {
    id: 'confirmation',
    step: '03',
    iconKey: 'check',
    title: 'Confirmation',
    description: 'Receive confirmation and next instructions.',
  },
  {
    id: 'resolution',
    step: '04',
    iconKey: 'sparkles',
    title: 'Resolution',
    description: 'Proceed according to the approved request.',
  },
]

export const REFUND_INFO_POINTS = [
  {
    id: 'eligibility',
    iconKey: 'shield',
    title: 'Confirmed After Review',
    description:
      'Refund eligibility is confirmed only after your request and any relevant order or condition details have been reviewed under the applicable policy.',
  },
  {
    id: 'method-details',
    iconKey: 'file',
    title: 'Method & Processing Details',
    description: POLICY_CONFIG.refundTimelineBusinessDays
      ? `Approved refunds follow the communicated method and an estimated ${POLICY_CONFIG.refundTimelineBusinessDays} business days.`
      : 'The exact refund method, applicable conditions, and processing details are communicated directly by our support team once a request is approved.',
  },
  {
    id: 'original-payment',
    iconKey: 'wallet',
    title: 'Original Payment Method',
    description:
      'Where applicable, approved refunds may be directed back to the original payment method used for the order, depending on the payment type and final review.',
  },
]

export const RETURN_EXCHANGE_FAQS = [
  {
    id: 'how-request-return',
    question: 'How can I request a return?',
    answer:
      'To inquire about a return, reach out to our team through the Contact page with your order reference, item name, and the reason for your request. Please note that this storefront preview does not process automated return submissions; our support team will guide you on eligibility and next steps.',
  },
  {
    id: 'exchange-item',
    question: 'Can I exchange a furniture item?',
    answer:
      'You are welcome to contact our support team to ask about exchanging a piece. Exchange eligibility and replacement availability are reviewed on a case-by-case basis, so we cannot guarantee an exchange before reviewing your order.',
  },
  {
    id: 'arrives-damaged',
    question: 'What should I do if my order arrives damaged?',
    answer:
      'Please document the damage or discrepancy with clear photographs, keep the packaging where feasible, and contact our support team with your order reference and description. Wait for our team to review the details and share next instructions.',
  },
  {
    id: 'return-after-use',
    question: 'Can I return a product after using it?',
    answer:
      'Return conditions regarding product use and item condition vary by policy and product category. Please contact our support team for confirmation on eligibility for your specific piece before taking further action.',
  },
  {
    id: 'auto-approved',
    question: 'Are return requests automatically approved?',
    answer:
      'No. Every return or exchange request goes through a review based on order details, product condition, and applicable policy. You will receive confirmation and instructions if a request is approved.',
  },
  {
    id: 'receive-refund',
    question: 'How will I receive my refund?',
    answer:
      'If a refund is approved after review, our support team will confirm the refund method and processing details directly. Where applicable, refunds may be processed back to the original payment method.',
  },
  {
    id: 'exchange-unavailable',
    question: 'What if my requested exchange product is unavailable?',
    answer:
      'Because exchanges depend on availability, our support team will let you know if the requested piece or variant is out of stock and share the available options applicable to your order.',
  },
  {
    id: 'how-contact',
    question: 'How can I contact AUREVA about my request?',
    answer:
      'You can reach our team through the Contact page using the "Returns & Refunds" or "Order Related" inquiry option. Including your order reference helps us understand your request more quickly.',
  },
]
