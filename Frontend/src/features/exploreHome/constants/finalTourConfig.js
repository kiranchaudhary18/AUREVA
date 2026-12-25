import { ROOM_CAMERA_CONFIG, ROOM_NAV_ORDER } from './roomCameraConfig.js'

/**
 * Pure Final Home Tour dialogue, stop builder, and template fallback summary
 * helpers (Step 16).
 * Strictly uses actual selected furniture & customization records — never
 * fabricates product dimensions, quality claims, or architectural approvals.
 */

export const FINAL_TOUR_STORAGE_KEY = 'aureva_final_tour_state'

export const FINAL_HOME_TYPE_LABELS = {
  '1bhk': '1 BHK Residence',
  '2bhk': '2 BHK Residence',
  '3bhk': '3 BHK Residence',
  '4bhk': '4 BHK Residence',
  villa: 'Luxury Villa',
}

export const FINAL_STYLE_LABELS = {
  'modern-minimal': 'Modern Minimal',
  'luxury-premium': 'Luxury & Premium',
  'traditional-elegant': 'Traditional & Elegant',
  'contemporary-comfortable': 'Contemporary & Comfortable',
}

function formatItemNames(roomItems = [], liveProducts = {}) {
  const names = []
  for (const item of roomItems.slice(0, 3)) {
    const product = liveProducts[item.productSlug] || liveProducts[item.productId]
    const label = product?.name || item.productSlug || ''
    if (!label) continue
    names.push(item.selectedColor ? `${item.selectedColor} ${label}` : label)
  }
  return names
}

/**
 * Generates an honest, grounded Hinglish walkthrough line from actual selected
 * items in that room.
 */
export function buildFinalRoomDialogue({
  roomId,
  roomItems = [],
  liveProducts = {},
  preferences = {},
}) {
  const names = formatItemNames(roomItems, liveProducts)
  const roomLabel = ROOM_CAMERA_CONFIG[roomId]?.label || roomId
  const listText =
    names.length === 0
      ? ''
      : names.length === 1
        ? names[0]
        : `${names.slice(0, -1).join(', ')} aur ${names[names.length - 1]}`

  if (names.length === 0) {
    return `Yeh raha aapka ${roomLabel.toLowerCase()}. Is room mein abhi koi furniture select nahi hua hai — aap chahein to yahan se koi bhi piece add kar sakte hain.`
  }

  switch (roomId) {
    case 'living-room':
      return `Yeh raha aapka final living room layout. Aapne jo ${listText} select kiya hai, woh yahan aapke latest arrangement ke saath preview ho raha hai.`
    case 'bedroom':
      return preferences?.specialRequirements?.includes('more-storage')
        ? `Yahan humne aapki storage requirement ko dhyan mein rakhte hue ${listText} include kiya hai. Aap chahein to finish ya arrangement adjust kar sakte hain.`
        : `Yeh raha aapka bedroom preview ${listText} ke saath. Har piece aapki latest customization aur selection ko reflect karta hai.`
    case 'dining-room':
      return `Yeh aapka dining area hai ${listText} ke saath — yahan aap family aur guests ke liye final layout review kar sakte hain.`
    case 'workspace':
      return `Yeh aapka workspace design hai ${listText} ke saath. Aap placement ya finish yahin se edit kar sakte hain.`
    default:
      return `Yeh raha aapka ${roomLabel} design ${listText} ke saath.`
  }
}

/**
 * Builds final walkthrough stops prioritizing rooms that have selected furniture,
 * then explored rooms, falling back to Living Room if the user hasn't picked items yet.
 */
export function buildFinalTourStops({
  groups = [],
  exploredRooms = [],
  liveProducts = {},
  preferences = {},
}) {
  const groupById = new Map((groups || []).map((g) => [g.roomId, g]))
  const roomIds = []

  for (const g of groups || []) {
    if (g.entries?.length > 0 && !roomIds.includes(g.roomId)) {
      roomIds.push(g.roomId)
    }
  }

  for (const rid of exploredRooms || []) {
    if (ROOM_CAMERA_CONFIG[rid] && !roomIds.includes(rid)) {
      roomIds.push(rid)
    }
  }

  if (roomIds.length === 0) {
    roomIds.push('living-room')
  }

  roomIds.sort((a, b) => ROOM_NAV_ORDER.indexOf(a) - ROOM_NAV_ORDER.indexOf(b))

  return roomIds.map((roomId) => {
    const group = groupById.get(roomId) || { roomId, entries: [], estimatedSubtotal: 0 }
    return {
      roomId,
      label: ROOM_CAMERA_CONFIG[roomId]?.label || roomId,
      entries: group.entries || [],
      estimatedSubtotal: Number(group.estimatedSubtotal || 0),
      dialogue: buildFinalRoomDialogue({
        roomId,
        roomItems: group.entries || [],
        liveProducts,
        preferences,
      }),
    }
  })
}

export function buildTemplateDesignSummary({
  homeType = '',
  preferences = {},
  groups = [],
  estimatedTotal = 0,
}) {
  const homeLabel = FINAL_HOME_TYPE_LABELS[homeType] || 'Custom Dream Home'
  const styleLabel =
    FINAL_STYLE_LABELS[preferences?.interiorStyle] ||
    preferences?.interiorStyle ||
    'Not specified'
  const colors =
    Array.isArray(preferences?.colorPreferences) && preferences.colorPreferences.length > 0
      ? preferences.colorPreferences.join(', ').replace(/-/g, ' ')
      : 'warm neutral tones'
  const reqs =
    Array.isArray(preferences?.specialRequirements) &&
    preferences.specialRequirements.length > 0
      ? preferences.specialRequirements.join(', ').replace(/-/g, ' ')
      : ''
  const totalPieces = groups.reduce(
    (s, g) => s + g.entries.reduce((qs, e) => qs + Number(e.quantity || 1), 0),
    0,
  )

  const summaryText =
    totalPieces > 0
      ? `For your ${homeLabel}, you selected ${totalPieces} AUREVA piece(s) across ${groups.length} room(s). ` +
        `Your palette leans toward ${colors} with a ${styleLabel !== 'Not specified' ? styleLabel.toLowerCase() : 'minimal contemporary'} direction` +
        `${reqs ? ` and focus on ${reqs}` : ''}. ` +
        `Estimated value is Rs. ${Math.round(estimatedTotal).toLocaleString('en-IN')} (final pricing and stock are verified in Cart & Checkout).`
      : `Your ${homeLabel} preferences (${styleLabel}, ${colors}) are saved. Add furniture from any room to complete your design summary.`

  return {
    homeLabel,
    styleLabel,
    summaryText,
    highlights: [
      `Home Layout: ${homeLabel}`,
      `Style Direction: ${styleLabel}`,
      `Colour Theme: ${colors}`,
      ...(reqs ? [`Special Preferences: ${reqs}`] : []),
    ],
    suggestedNextSteps: [
      'Review quantities and colours inside My Dream Home before checking out.',
      'Confirm final prices, offers, taxes, and shipping in Cart & Checkout.',
    ],
    providerUsed: 'template-summary',
    degraded: false,
  }
}

/**
 * Strips any PII, prices, discounts, and 3D coordinates before calling
 * backend summary/PDF endpoints.
 */
export function buildFinalSummaryApiPayload({
  homeType = '',
  exploredRooms = [],
  preferences = {},
  items = [],
  summaryText = '',
}) {
  return {
    homeType: homeType || '',
    exploredRooms: Array.isArray(exploredRooms) ? exploredRooms : [],
    summaryText: summaryText ? String(summaryText).slice(0, 900) : '',
    preferences: {
      interiorStyle: preferences?.interiorStyle || null,
      furnitureCategories: Array.isArray(preferences?.furnitureCategories)
        ? preferences.furnitureCategories
        : [],
      budgetRange: preferences?.budgetRange || null,
      colorPreferences: Array.isArray(preferences?.colorPreferences)
        ? preferences.colorPreferences
        : [],
      specialRequirements: Array.isArray(preferences?.specialRequirements)
        ? preferences.specialRequirements
        : [],
    },
    items: (Array.isArray(items) ? items : []).map((i) => ({
      productId: i.productId || '',
      productSlug: i.productSlug || '',
      roomId: i.roomId || 'living-room',
      selectedColor: i.selectedColor || '',
      selectedMaterial: i.selectedMaterial || '',
      quantity: Math.max(1, Math.min(20, Math.floor(Number(i.quantity) || 1))),
    })),
  }
}
