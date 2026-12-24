/**
 * Configurable contact details for AUREVA – Furniture & Living.
 * Replace placeholder values with verified company details before launch.
 */

export const CONTACT_CARDS = [
  {
    id: 'customer-care',
    iconKey: 'mail',
    title: 'Customer Care',
    description:
      'Our team is here to help with your questions and shopping experience.',
    details: [
      { label: 'Email', value: 'hello@aureva.com', href: 'mailto:hello@aureva.com' },
      { label: 'Phone', value: '+91 00000 00000', href: 'tel:+910000000000' },
    ],
    note: 'Placeholder contact details for demo preview.',
  },
  {
    id: 'visit-us',
    iconKey: 'mapPin',
    title: 'Visit Us',
    description:
      'Connect with us for furniture and interior inspiration.',
    details: [
      {
        label: 'Address (Sample Placeholder)',
        value: 'Studio Address Line, Design District, City – 000000, India',
      },
    ],
    note: 'No physical showroom is configured yet; online inquiries only.',
  },
  {
    id: 'business-hours',
    iconKey: 'clock',
    title: 'Business Hours',
    description:
      'Sample support availability hours (configurable prior to launch).',
    details: [
      { label: 'Monday – Saturday', value: '10:00 AM – 6:00 PM' },
      { label: 'Sunday', value: 'Closed' },
    ],
    note: 'Standard response times apply on business days.',
  },
]

export const INQUIRY_TYPES = [
  'Product Information',
  'Order Related',
  'Delivery & Shipping',
  'Returns & Refunds',
  'Design Consultation',
  'General Inquiry',
]
