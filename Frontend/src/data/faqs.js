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

export const FAQ_CATEGORIES = [
  { id: 'all', label: 'All Questions' },
  { id: 'orders-payments', label: 'Orders & Payments' },
  { id: 'shipping-delivery', label: 'Shipping & Delivery' },
  { id: 'returns-exchanges', label: 'Returns & Exchanges' },
  { id: 'warranty-care', label: 'Warranty & Product Care' },
  { id: 'products-shopping', label: 'Products & Shopping' },
  { id: 'account-support', label: 'Account & Support' },
]

export const FAQ_ITEMS = [
  // A. Orders & Payments
  {
    id: 'ord-place',
    category: 'orders-payments',
    question: 'How can I place an order on AUREVA?',
    answer:
      'Browse pieces on the Shop or Collections pages, select any available color, material, or size options on the product details page, and click Add to Cart. From your cart, proceed to Checkout to enter delivery details, choose a delivery option, review the summary, and place your frontend demo order.',
    link: { label: 'Explore Shop', to: '/shop' },
  },
  {
    id: 'ord-modify',
    category: 'orders-payments',
    question: 'Can I modify or cancel my order?',
    answer:
      'Self-service order modification and cancellation are not available after checkout. Because eligibility depends on whether an order has moved toward preparation or dispatch, please contact our support team as soon as possible with your order reference for guidance.',
    link: { label: 'Contact Support', to: '/contact' },
  },
  {
    id: 'ord-details',
    category: 'orders-payments',
    question: 'How can I check my order details?',
    answer:
      'Right after placing a demo order, details appear on the Order Confirmation page. Signed-in customers can also review saved demo orders and individual order breakdowns inside My Account → My Orders.',
    link: { label: 'View My Orders', to: '/account?tab=orders' },
  },
  {
    id: 'ord-payments',
    category: 'orders-payments',
    question: 'Which payment methods are available?',
    answer:
      'Cash on Delivery is currently selectable in the frontend demo checkout. Online Payment options (UPI, cards, and net banking) are visibly marked as Coming Soon and are disabled. No card numbers, UPI PINs, or banking credentials are collected on this storefront.',
  },
  {
    id: 'ord-cod',
    category: 'orders-payments',
    question: 'Is Cash on Delivery available?',
    answer:
      'Yes, Cash on Delivery is the active option available in the checkout preview for this frontend-only storefront. Final live payment availability will be confirmed before production launch.',
  },
  {
    id: 'ord-confirmation',
    category: 'orders-payments',
    question: 'How will I receive my order confirmation?',
    answer:
      'Upon completing the frontend demo checkout, you are navigated to an Order Confirmation page displaying your generated order reference, summary, and delivery details. Because this is a frontend-only preview with no mail server, confirmation emails are not sent.',
  },

  // B. Shipping & Delivery
  {
    id: 'ship-time',
    category: 'shipping-delivery',
    question: 'How long does delivery take?',
    answer: `Delivery timelines shown at checkout are indicative estimates rather than guaranteed dates. Our checkout configuration currently displays ${standardOption?.estimate || 'an estimate during checkout'} for Standard Delivery${expressOption ? ` and ${expressOption.estimate} for Express Delivery` : ''}.`,
    link: { label: 'Shipping & Delivery', to: '/shipping-delivery' },
  },
  {
    id: 'ship-charges',
    category: 'shipping-delivery',
    question: 'Are delivery charges applicable?',
    answer: `Yes, delivery charges depend on your order subtotal and chosen method. Standard Delivery is free on orders of ${thresholdLabel} or above and ${standardFeeLabel} below ${thresholdLabel}.${expressOption ? ` Express Delivery adds a ${expressSurchargeLabel} surcharge (${expressAboveLabel} at ${thresholdLabel}+ or ${expressBelowLabel} below ${thresholdLabel}).` : ''} Final charges are always shown at checkout.`,
    link: { label: 'View Delivery Rates', to: '/shipping-delivery' },
  },
  {
    id: 'ship-location',
    category: 'shipping-delivery',
    question: 'Do you deliver to my location?',
    answer:
      'Delivery availability and applicable services may vary by destination and product type. We do not currently provide a live PIN code serviceability checker, so please review available options at checkout or contact our team with your location details.',
    link: { label: 'Contact Support', to: '/contact' },
  },
  {
    id: 'ship-address-change',
    category: 'shipping-delivery',
    question: 'Can I change my delivery address?',
    answer:
      'Address changes cannot be made automatically once an order has been placed. Reach out to our support team promptly with your order reference to check whether an update can still be accommodated.',
    link: { label: 'Contact Support', to: '/contact' },
  },
  {
    id: 'ship-track',
    category: 'shipping-delivery',
    question: 'How can I track my order?',
    answer:
      'Real-time courier tracking is not currently active on this storefront. Signed-in customers can view saved demo order details and status summaries under My Account → My Orders. Live tracking updates will appear there once supported.',
    link: { label: 'View My Orders', to: '/account?tab=orders' },
  },
  {
    id: 'ship-damaged',
    category: 'shipping-delivery',
    question: 'What should I do if my furniture arrives damaged?',
    answer:
      'Document visible packaging or product damage with clear photographs, keep the packaging where feasible, and reach out through our Contact page with your order reference so our team can review the issue and advise on next steps.',
    link: { label: 'Return & Exchange', to: '/return-exchange' },
  },

  // C. Returns & Exchanges
  {
    id: 'ret-request',
    category: 'returns-exchanges',
    question: 'How can I request a return?',
    answer:
      'Reach out through our Contact page with your order reference, product name, and reason for the request. This frontend preview does not process automated return submissions; our support team reviews each inquiry individually and confirms applicable terms.',
    link: { label: 'Return & Exchange', to: '/return-exchange' },
  },
  {
    id: 'ret-exchange',
    category: 'returns-exchanges',
    question: 'Can I exchange a furniture item?',
    answer:
      'You may contact our support team to ask about exchanging an item. Exchange eligibility and replacement stock availability are reviewed per order and are not guaranteed before review.',
    link: { label: 'Exchange Information', to: '/return-exchange' },
  },
  {
    id: 'ret-eligibility',
    category: 'returns-exchanges',
    question: 'What are the return eligibility conditions?',
    answer:
      'Final return windows, product-condition rules, restocking or pickup fees, and return shipping charges are not confirmed on this storefront. Please contact our support team to confirm return eligibility and applicable conditions for your order.',
    link: { label: 'Contact Support', to: '/contact' },
  },
  {
    id: 'ret-refunds',
    category: 'returns-exchanges',
    question: 'How are refunds processed?',
    answer:
      'Refund eligibility is confirmed only after a request is reviewed under the applicable policy. Our support team communicates the exact refund method and processing details once approved; where applicable, approved refunds may go back to the original payment method.',
    link: { label: 'Refund Information', to: '/return-exchange' },
  },
  {
    id: 'ret-wrong-product',
    category: 'returns-exchanges',
    question: 'What should I do if I receive the wrong product?',
    answer:
      'Please photograph the item received along with its packaging and label, keep your order reference handy, and reach out through our Contact page so our support team can review the discrepancy and guide next steps.',
    link: { label: 'Contact Support', to: '/contact' },
  },

  // D. Warranty & Product Care
  {
    id: 'war-included',
    category: 'warranty-care',
    question: 'Do AUREVA products come with a warranty?',
    answer:
      'Warranty coverage varies by product and confirmed warranty terms—it should not be assumed to be identical across every item. Please review product-specific documentation or contact our support team to confirm warranty details for a particular piece.',
    link: { label: 'Warranty Page', to: '/warranty' },
  },
  {
    id: 'war-check',
    category: 'warranty-care',
    question: 'How can I check my product warranty?',
    answer:
      'Check the warranty documentation provided with your product and order details. If details are unavailable or you need confirmation before ordering, contact our support team with the product name or order reference.',
    link: { label: 'Warranty Page', to: '/warranty' },
  },
  {
    id: 'war-coverage',
    category: 'warranty-care',
    question: 'What does the warranty cover?',
    answer:
      'Depending on the specific product terms, warranties may apply to structural components, materials, upholstery and finishes, or hardware and fittings. Common exclusions often include normal wear, accidental damage, improper care, or unauthorized modifications—always refer to the applicable product terms.',
    link: { label: 'Understanding Coverage', to: '/warranty' },
  },
  {
    id: 'war-wood-care',
    category: 'warranty-care',
    question: 'How should I maintain wooden furniture?',
    answer:
      'Dust regularly with a soft, dry cloth following the grain, use coasters or mats beneath hot or damp items, and keep pieces away from prolonged direct sunlight and excessive humidity. Always follow any product-specific care instructions provided.',
  },
  {
    id: 'war-upholstery-care',
    category: 'warranty-care',
    question: 'How do I clean upholstered furniture?',
    answer:
      'Vacuum gently on low suction with a soft brush attachment, blot spills softly with a clean absorbent cloth rather than rubbing, and rotate loose cushions for even wear. Check fabric-specific care instructions before attempting deeper cleaning.',
  },
  {
    id: 'war-defect',
    category: 'warranty-care',
    question: 'What should I do if my product develops a defect?',
    answer:
      'Avoid unauthorized repairs or modifications. Keep your order reference ready, take clear photos of the issue where applicable, and reach out to our support team through the Contact page for guidance on next steps.',
    link: { label: 'Contact Support', to: '/contact' },
  },

  // E. Products & Shopping
  {
    id: 'prod-find-right',
    category: 'products-shopping',
    question: 'How can I find the right furniture for my space?',
    answer:
      'Use the Shop page filters (category, price, material, color, availability, and rating) to narrow individual pieces, or visit Collections and the Journal for curated room edits and interior inspiration.',
    link: { label: 'Browse Collections', to: '/collections' },
  },
  {
    id: 'prod-dimensions',
    category: 'products-shopping',
    question: 'Are product dimensions available?',
    answer:
      'Yes, each product details page includes a dedicated Specifications and Dimensions section showing width, height, depth, and weight where configured, helping you plan doorways and room clearance before ordering.',
  },
  {
    id: 'prod-colors',
    category: 'products-shopping',
    question: 'Can I see different product colors?',
    answer:
      'Products that support multiple color finishes display interactive color swatches on their details page. Selecting a swatch updates your chosen variant and switches the preview image when variant imagery is available.',
  },
  {
    id: 'prod-images',
    category: 'products-shopping',
    question: 'Are product images accurate?',
    answer:
      'Product imagery is curated to reflect each piece’s overall silhouette, proportion, and finish tone. Because natural wood grain, textiles, screen calibration, and room lighting vary, slight visual differences may occur in person.',
  },
  {
    id: 'prod-wishlist',
    category: 'products-shopping',
    question: 'How can I add products to my wishlist?',
    answer:
      'Click the heart icon on any product card, Quick View modal, or product details page to save or remove a piece. Your wishlist persists locally in your browser and can be reviewed inside My Account → My Wishlist when signed in.',
    link: { label: 'Explore Shop', to: '/shop' },
  },
  {
    id: 'prod-compare',
    category: 'products-shopping',
    question: 'Can I compare different furniture products?',
    answer:
      'A dedicated side-by-side product comparison tool is not currently built. As a practical workaround, you can save shortlisted pieces to your Wishlist or open their product details pages to review dimensions, materials, and pricing.',
  },

  // F. Account & Support
  {
    id: 'acc-create',
    category: 'account-support',
    question: 'How do I create an AUREVA account?',
    answer:
      'Visit the Sign Up page and enter your name, email address, mobile number, and password. Because this is a frontend-only preview, demo accounts are stored locally in your browser (using salted SHA-256 hashes rather than plaintext passwords).',
    link: { label: 'Create Account', to: '/signup' },
  },
  {
    id: 'acc-forgot-password',
    category: 'account-support',
    question: 'I forgot my password. What should I do?',
    answer:
      'Open the Forgot Password page to step through the frontend demo recovery flow and preview the Reset Password screen. No recovery emails are sent because this preview is not connected to a backend mail server.',
    link: { label: 'Forgot Password', to: '/forgot-password' },
  },
  {
    id: 'acc-previous-orders',
    category: 'account-support',
    question: 'Where can I see my previous orders?',
    answer:
      'Sign in and open My Account → My Orders to view demo orders created through the checkout flow in this browser, along with status filters, search by reference, and individual order detail views.',
    link: { label: 'My Orders', to: '/account?tab=orders' },
  },
  {
    id: 'acc-update-info',
    category: 'account-support',
    question: 'How can I update my account information?',
    answer:
      'Inside My Account → Profile Overview, click Edit Profile to update your full name, mobile number, or local profile avatar preview. Saved addresses can also be managed inside My Addresses.',
    link: { label: 'My Account', to: '/account' },
  },
  {
    id: 'acc-contact',
    category: 'account-support',
    question: 'How do I contact customer support?',
    answer:
      'Use our Contact page to submit an inquiry using the form (stored locally in this frontend demo—no emails are actually sent) or view the configurable contact details and sample business hours.',
    link: { label: 'Contact Us', to: '/contact' },
  },
]

export const POPULAR_FAQ_IDS = [
  'ship-track',
  'ret-request',
  'ord-payments',
  'acc-contact',
]

export const RELATED_HELP_PAGES = [
  {
    id: 'shipping',
    iconKey: 'truck',
    title: 'Shipping & Delivery',
    description: 'Delivery methods, indicative timelines, fees, and preparation tips.',
    to: '/shipping-delivery',
  },
  {
    id: 'returns',
    iconKey: 'rotate',
    title: 'Return & Exchange',
    description: 'Return inquiry guidance, exchanges, damaged items, and refunds.',
    to: '/return-exchange',
  },
  {
    id: 'warranty',
    iconKey: 'shield',
    title: 'Warranty',
    description: 'Product warranty considerations, general limitations, and care tips.',
    to: '/warranty',
  },
  {
    id: 'contact',
    iconKey: 'mail',
    title: 'Contact Us',
    description: 'Reach our team with product, order, or delivery questions.',
    to: '/contact',
  },
]
