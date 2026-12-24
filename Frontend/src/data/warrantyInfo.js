/**
 * Centralized Warranty & Care information for AUREVA – Furniture & Living.
 *
 * Unconfirmed commercial terms stay `null` in WARRANTY_CONFIG until finalized
 * by the business. UI copy must never present placeholder figures as confirmed policy.
 */

export const WARRANTY_CONFIG = {
  standardDurationYears: null,
  uniformCoverageAcrossCatalog: false,
  confirmedExclusionsPublished: false,
}

export const WARRANTY_COVERAGE_ITEMS = [
  {
    id: 'structural',
    iconKey: 'layers',
    title: 'Structural Components',
    description:
      'Frames, legs, joints, and load-bearing elements may carry product-specific warranty coverage depending on construction and materials. Please check the warranty information provided with your product or contact our support team for product-specific details.',
  },
  {
    id: 'materials',
    iconKey: 'trees',
    title: 'Furniture Materials',
    description:
      'Natural timber, engineered wood, stone, glass, and composite surfaces each behave differently over time. Please check the warranty information provided with your product or contact our support team for product-specific details.',
  },
  {
    id: 'upholstery',
    iconKey: 'sparkles',
    title: 'Upholstery & Finishes',
    description:
      'Coverage for fabrics, leather, coatings, stains, and surface finishes varies by piece and confirmed warranty terms. Please check the warranty information provided with your product or contact our support team for product-specific details.',
  },
  {
    id: 'hardware',
    iconKey: 'wrench',
    title: 'Hardware & Fittings',
    description:
      'Hinges, drawer runners, fasteners, brackets, and adjustable mechanisms are subject to the terms defined for each product. Please check the warranty information provided with your product or contact our support team for product-specific details.',
  },
]

export const WARRANTY_LIMITATIONS = [
  {
    id: 'wear-and-tear',
    number: '01',
    title: 'Normal Wear and Tear',
    description:
      'Gradual surface aging, minor fading, natural patina, slight softening of cushions, or routine changes resulting from everyday household use.',
  },
  {
    id: 'accidental-damage',
    number: '02',
    title: 'Accidental Damage',
    description:
      'Scratches, dents, stains, spills, impacts, tearing, or breakage caused by accidents, moving, pets, or external force after delivery.',
  },
  {
    id: 'improper-use',
    number: '03',
    title: 'Improper Use or Maintenance',
    description:
      'Issues arising from unintended use, exceeding load suitability, assembly errors not performed under approved guidance, or unsuitable cleaning methods.',
  },
  {
    id: 'modifications',
    number: '04',
    title: 'Unauthorized Modifications',
    description:
      'Alterations, re-finishing, repairs, or structural adjustments carried out outside authorized recommendations or guidance.',
  },
  {
    id: 'environment',
    number: '05',
    title: 'Unsuitable Environmental Conditions',
    description:
      'Damage linked to prolonged direct sunlight, excessive humidity, damp spaces, extreme temperature swings, or outdoor placement of indoor pieces.',
  },
]

export const WARRANTY_ASSISTANCE_STEPS = [
  {
    id: 'find-order',
    step: '01',
    iconKey: 'file',
    title: 'Find Your Order',
    description: 'Keep your order reference and basic purchase details handy.',
  },
  {
    id: 'describe-issue',
    step: '02',
    iconKey: 'message',
    title: 'Describe the Issue',
    description: 'Explain clearly what you noticed and when the issue appeared.',
  },
  {
    id: 'supporting-details',
    step: '03',
    iconKey: 'camera',
    title: 'Share Supporting Details',
    description:
      'Prepare clear, well-lit photographs showing the affected area where applicable.',
  },
  {
    id: 'contact-team',
    step: '04',
    iconKey: 'mail',
    title: 'Contact Our Team',
    description:
      'Reach out through our Contact page to receive guidance on the next steps.',
  },
]

export const PRODUCT_CARE_TIPS = [
  {
    id: 'wooden',
    iconKey: 'trees',
    title: 'Wooden Furniture',
    tips: [
      'Dust regularly with a soft, dry, lint-free cloth following the grain.',
      'Use coasters and mats beneath hot dishes, glasses, or damp objects.',
      'Keep away from prolonged direct sunlight and sudden humidity changes.',
      'Always follow the product-specific care instructions where available.',
    ],
  },
  {
    id: 'upholstered',
    iconKey: 'sofa',
    title: 'Upholstered Furniture',
    tips: [
      'Vacuum gently on low suction using a soft brush attachment.',
      'Blot accidental spills softly with a clean, absorbent cloth instead of rubbing.',
      'Rotate loose cushions periodically for even everyday wear.',
      'Refer to fabric-specific care labels before attempting deeper cleaning.',
    ],
  },
  {
    id: 'leather',
    iconKey: 'feather',
    title: 'Leather Furniture',
    tips: [
      'Wipe lightly with a soft, dry cloth to remove surface dust.',
      'Position away from radiators, heaters, and harsh direct sunlight.',
      'Avoid abrasive tools or harsh household cleaners on leather surfaces.',
      'Follow the care guidance supplied with your specific leather piece.',
    ],
  },
  {
    id: 'metal',
    iconKey: 'wrench',
    title: 'Metal Components',
    tips: [
      'Dust metal frames and hardware using a soft microfiber cloth.',
      'Wipe away moisture promptly and dry thoroughly to help preserve the finish.',
      'Avoid abrasive pads or harsh chemical agents that may scratch coatings.',
      'Check visible fasteners occasionally as part of routine upkeep.',
    ],
  },
  {
    id: 'general',
    iconKey: 'sparkles',
    title: 'General Furniture Maintenance',
    tips: [
      'Lift pieces rather than dragging them when rearranging a room.',
      'Use protective felt pads beneath furniture legs on hard flooring.',
      'Allow room airflow and stable indoor temperatures where practical.',
      'Consult product-specific care instructions or contact support if unsure.',
    ],
  },
]

export const WARRANTY_FAQS = [
  {
    id: 'check-warranty',
    question: 'How can I check my product warranty?',
    answer:
      'Review the warranty information provided with your product documentation and order details. If details are unavailable or you would like confirmation for a specific piece, please reach out to our support team with the product name or order reference.',
  },
  {
    id: 'every-product',
    question: 'Does every AUREVA product have a warranty?',
    answer:
      'Warranty coverage is not uniform across every item and depends on the specific product and its confirmed terms. Please check product-specific documentation or contact our support team to confirm whether a warranty applies to the piece you are considering.',
  },
  {
    id: 'info-needed',
    question: 'What information is needed for warranty assistance?',
    answer:
      'It helps to have your order reference, product name, variant details, a clear description of the concern, and well-lit photographs showing the affected area where applicable.',
  },
  {
    id: 'develops-issue',
    question: 'What should I do if my furniture develops an issue?',
    answer:
      'Avoid attempting unauthorized repairs or alterations right away. Document the issue clearly, keep your order information handy, and contact our support team through the Contact page so we can guide you on the next steps.',
  },
  {
    id: 'accidental-damage',
    question: 'Does warranty cover accidental damage?',
    answer:
      'In general, furniture warranties often exclude accidental damage such as spills, scratches, impacts, or improper handling, though actual exclusions depend on the applicable product terms. Please confirm specifics with our support team.',
  },
  {
    id: 'after-exchange',
    question: 'Can I request warranty assistance after a product exchange?',
    answer:
      'Warranty eligibility following an exchange depends on the order history and the applicable product warranty terms. Please contact our support team with your original and exchange order references so they can review your case.',
  },
  {
    id: 'contact-support',
    question: 'How can I contact the AUREVA support team?',
    answer:
      'Visit our Contact page and select the inquiry type that best matches your question. Including your order reference and product name will help our team respond with relevant guidance.',
  },
]
