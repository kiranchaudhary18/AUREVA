/**
 * Centralized Terms of Service content for AUREVA – Furniture & Living.
 *
 * This project is currently a frontend-only portfolio preview with no backend API,
 * payment gateway, order fulfillment server, or tax engine connected.
 * All unconfirmed legal metadata stays `null` until approved for a real launch.
 */

export const TERMS_META = {
  effectiveDate: null,
  lastUpdated: null,
  effectiveDateDisplay: 'Pending approval (placeholder — not yet finalized)',
  lastUpdatedDisplay: 'Pending legal review before production launch',
  legalEntityName: null,
  governingLawJurisdiction: null,
  disputeResolutionVenue: null,
  isProductionApproved: false,
}

export const TERMS_TOC = [
  { id: 'introduction', number: '01', label: 'Introduction' },
  { id: 'website-usage', number: '02', label: 'Website Usage' },
  { id: 'products-descriptions', number: '03', label: 'Products and Descriptions' },
  { id: 'pricing-payments', number: '04', label: 'Pricing and Payments' },
  { id: 'orders-confirmation', number: '05', label: 'Orders and Confirmation' },
  { id: 'shipping-delivery', number: '06', label: 'Shipping and Delivery' },
  { id: 'returns-exchanges', number: '07', label: 'Returns and Exchanges' },
  { id: 'warranty', number: '08', label: 'Warranty' },
  { id: 'customer-accounts', number: '09', label: 'Customer Accounts' },
  { id: 'intellectual-property', number: '10', label: 'Intellectual Property' },
  { id: 'third-party-services', number: '11', label: 'Third-Party Services' },
  { id: 'website-availability', number: '12', label: 'Website Availability' },
  { id: 'limitation-liability', number: '13', label: 'Limitation of Liability' },
  { id: 'governing-law', number: '14', label: 'Governing Law' },
  { id: 'changes-to-terms', number: '15', label: 'Changes to Terms' },
  { id: 'contact-information', number: '16', label: 'Contact Information' },
]

export const WEBSITE_USAGE_RULES = [
  'Provide accurate and current information when completing website forms, creating a demo account, or entering delivery details.',
  'Do not intentionally misuse website features, submit harmful content, or engage in unlawful activity through the site.',
  'Do not attempt unauthorized access to any part of the website, underlying code, or another user’s stored information.',
  'Do not interfere with the website’s normal availability, performance, or security.',
  'Do not copy, scrape, redistribute, or misuse website content in ways that violate applicable rights.',
]

export const PRODUCT_DESCRIPTION_POINTS = [
  'AUREVA aims to present product descriptions, photography, dimensions, materials, and variant details as clearly and accurately as possible.',
  'Product photographs may appear slightly different in person due to lighting, room context, screen calibration, or display settings.',
  'Customers should review listed dimensions, specifications, and doorway/space clearance carefully before purchasing.',
  'Product availability, finishes, and catalog details may change over time and may be updated when necessary.',
]

export const PRICING_PAYMENT_POINTS = [
  'Product prices are displayed on the storefront in Indian Rupees (INR).',
  'Applicable delivery charges calculated from current checkout configuration (and any future applicable taxes or charges once defined) should be clearly displayed prior to order confirmation.',
  'Payment options are limited to the methods actually implemented and active during checkout. Currently, Cash on Delivery is selectable for the frontend demo, while Online Payment is disabled and marked Coming Soon.',
  'Customers should provide accurate billing and contact details when completing checkout.',
  'In a live production environment, orders and payments would be subject to applicable verification and processing rules.',
]

export const ORDER_PROCESS_POINTS = [
  'Customers may browse products, select available variants, add items to the Shopping Cart, and proceed through the Checkout flow.',
  'Customers should carefully review product details, quantities, delivery address, delivery option, and order totals before confirming.',
  'Order confirmation depends on the actual implemented system. In this frontend-only preview, placing an order saves a demo record locally in browser storage and does not execute a real commercial transaction.',
  'In a production launch, real orders may require review, inventory verification, or confirmation before fulfillment begins.',
]

export const CUSTOMER_ACCOUNT_POINTS = [
  'Customers are responsible for providing accurate information when creating or updating a profile.',
  'Customers should keep their login credentials private and avoid sharing account access.',
  'If unauthorized account activity is suspected, customers should notify support promptly.',
  'Account features—such as saved addresses, wishlists, and order history—depend on the functionality implemented. Currently, demo accounts and sessions operate locally inside the browser rather than on a backend identity server.',
]

export const INTELLECTUAL_PROPERTY_ELEMENTS = [
  'The AUREVA brand name, tagline, and logo presentation.',
  'Product photographs and editorial interior imagery (subject to applicable ownership or licensing terms of their respective creators).',
  'Product descriptions, editorial articles, and written policy content.',
  'Graphics, visual layouts, interface design, and typography styling.',
]

export const AVAILABILITY_POINTS = [
  'Website content, catalog listings, and interactive features may be updated or revised over time.',
  'Certain features or pages may temporarily be unavailable during updates, maintenance, or development.',
  'Product details, pricing, and availability may change without prior notice in the storefront preview.',
  'Reasonable efforts are made to maintain smooth functionality, though uninterrupted or error-free availability cannot be guaranteed.',
]

export const RELATED_POLICY_LINKS = [
  {
    id: 'privacy',
    iconKey: 'lock',
    title: 'Privacy Policy',
    description: 'How browser-side data and personal details may be handled.',
    to: '/privacy-policy',
  },
  {
    id: 'returns',
    iconKey: 'rotate',
    title: 'Return & Exchange',
    description: 'Return inquiries, exchanges, damaged items, and refunds.',
    to: '/return-exchange',
  },
  {
    id: 'shipping',
    iconKey: 'truck',
    title: 'Shipping & Delivery',
    description: 'Delivery methods, indicative timelines, fees, and preparation.',
    to: '/shipping-delivery',
  },
  {
    id: 'warranty',
    iconKey: 'shield',
    title: 'Warranty',
    description: 'Product warranty considerations, limitations, and care tips.',
    to: '/warranty',
  },
  {
    id: 'faqs',
    iconKey: 'help',
    title: 'FAQs',
    description: 'Answers about ordering, delivery, payments, and support.',
    to: '/faqs',
  },
]
