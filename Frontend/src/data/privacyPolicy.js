/**
 * Centralized Privacy Policy content for AUREVA – Furniture & Living.
 *
 * This project is currently a frontend-only portfolio preview with no backend API,
 * database, analytics suite, payment gateway, or mail server connected.
 * Unconfirmed legal metadata remains `null` until approved for a real launch.
 */

export const PRIVACY_META = {
  effectiveDate: null,
  lastUpdated: null,
  effectiveDateDisplay: 'Pending approval (placeholder — not yet finalized)',
  lastUpdatedDisplay: 'Pending review before production launch',
  legalEntityName: null,
  isProductionApproved: false,
}

export const PRIVACY_TOC = [
  { id: 'introduction', number: '01', label: 'Introduction' },
  { id: 'information-we-collect', number: '02', label: 'Information We Collect' },
  { id: 'how-we-use-information', number: '03', label: 'How We Use Information' },
  { id: 'cookies-technologies', number: '04', label: 'Cookies & Technologies' },
  { id: 'sharing-information', number: '05', label: 'Sharing of Information' },
  { id: 'data-security', number: '06', label: 'Data Security' },
  { id: 'data-retention', number: '07', label: 'Data Retention' },
  { id: 'privacy-rights', number: '08', label: 'Privacy Rights' },
  { id: 'childrens-privacy', number: '09', label: "Children's Privacy" },
  { id: 'third-party-links', number: '10', label: 'Third-Party Links' },
  { id: 'policy-updates', number: '11', label: 'Policy Updates' },
  { id: 'contact-information', number: '12', label: 'Contact Information' },
]

export const COLLECTION_GROUPS = [
  {
    id: 'personal',
    label: 'A',
    title: 'Personal Information',
    intro:
      'Details entered directly into forms on this storefront—such as Contact, Showroom Inquiry, Newsletter, Signup, and Checkout—may include:',
    items: [
      'Full name',
      'Email address',
      'Mobile or phone number (where requested or optionally provided)',
      'Delivery address details (building, street, landmark, city, state, PIN code, country)',
      'Separate billing address details (only when entered during Checkout)',
    ],
    note: 'Because the current application is frontend-only, form submissions are not sent to an AUREVA server. Newsletter input is validated locally in component state without storing emails; Contact and Showroom Inquiry submissions are stored locally in browser localStorage.',
  },
  {
    id: 'account',
    label: 'B',
    title: 'Account Information',
    intro:
      'When you use the frontend demo authentication and account dashboard:',
    items: [
      'Account profile details (full name, email address, mobile number, and optional local avatar preview)',
      'Login credentials handled locally as a salted SHA-256 hash rather than plaintext password storage',
      'Active demo session marker (saved in localStorage if Remember Me is selected, or sessionStorage otherwise)',
      'Saved addresses, wishlist product selections, and account notification preference toggles',
    ],
  },
  {
    id: 'order',
    label: 'C',
    title: 'Order Information',
    intro:
      'When you use the Shopping Cart and frontend demo Checkout flow:',
    items: [
      'Products added to your cart, selected variants (color, material, size), and quantities',
      'Applied coupon codes and saved-for-later items',
      'Selected delivery method and Cash on Delivery demo choice (Online Payment is marked Coming Soon and does not collect card or banking data)',
      'Generated demo order references, delivery address snapshots, and local order history',
    ],
  },
  {
    id: 'technical',
    label: 'D',
    title: 'Technical Information',
    intro:
      'This frontend does not collect IP addresses, device fingerprints, or browsing analytics inside application code.',
    items: [
      'Standard web requests—such as loading Google Fonts (Cormorant Garamond and Inter) from fonts.googleapis.com and fonts.gstatic.com—may expose typical HTTP request metadata (like browser type or IP address) to those external font hosts under their own policies.',
      'Recently viewed product IDs are stored locally in your browser via localStorage to power the Recently Viewed section.',
    ],
  },
]

export const USE_OF_INFORMATION_ITEMS = [
  'Creating and managing frontend demo customer accounts and profile updates.',
  'Operating the shopping cart, applying demo coupons, and displaying checkout summaries.',
  'Showing delivery method choices and saving demo order history and confirmation details.',
  'Storing and displaying demo contact and showroom inquiry submissions locally inside your browser.',
  'Managing wishlists, saved-for-later selections, saved addresses, and recently viewed items.',
  'Maintaining core client-side website functionality and form validation.',
]

export const COOKIE_CATEGORIES = [
  {
    id: 'essential',
    title: 'Essential Website Functionality',
    status: 'Browser Storage Active',
    description:
      'This application does not set HTTP cookies via document.cookie. Instead, it relies on browser localStorage and sessionStorage to persist cart contents, wishlist items, saved addresses, demo accounts, active sessions, recently viewed items, and demo inquiries directly on your device.',
  },
  {
    id: 'preferences',
    title: 'Remembering User Preferences',
    status: 'Browser Storage Active',
    description:
      'Preferences such as your applied coupon code, Remember Me session choice, and demo account notification toggles are saved locally so they persist across refreshes in the same browser.',
  },
  {
    id: 'analytics',
    title: 'Website Performance & Analytics',
    status: 'Not Currently Implemented',
    description:
      'No analytics SDKs, session-recording tools, or performance tracking pixels (such as Google Analytics or Hotjar) are installed in this project.',
  },
  {
    id: 'marketing',
    title: 'Marketing Technologies',
    status: 'Not Currently Implemented',
    description:
      'No advertising cookies, retargeting pixels, or third-party marketing trackers are active on this storefront.',
  },
]

export const SHARING_CATEGORIES = [
  {
    title: 'Payment Service Providers',
    detail:
      'Only if online payment gateways are integrated in a future production release. No payment gateway is connected at present.',
  },
  {
    title: 'Delivery & Logistics Partners',
    detail:
      'Only if real order fulfillment and courier integrations are connected to process deliveries.',
  },
  {
    title: 'Website Hosting & Infrastructure Providers',
    detail:
      'Providers that host and deliver the website files when deployed online, subject to standard infrastructure operations.',
  },
  {
    title: 'Customer Support Service Providers',
    detail:
      'Only if third-party ticketing, email, or support platforms are adopted in the future.',
  },
  {
    title: 'Legal or Regulatory Authorities',
    detail:
      'Where disclosure is reasonably required to comply with applicable law, legal process, or valid governmental requests.',
  },
]

export const PRIVACY_RIGHTS_LIST = [
  'Accessing personal information that may be held about you.',
  'Requesting correction of inaccurate or incomplete information.',
  'Requesting deletion of personal information where applicable.',
  'Asking questions about how information is handled or stored.',
  'Withdrawing consent where processing relies on consent and withdrawal is applicable.',
]
