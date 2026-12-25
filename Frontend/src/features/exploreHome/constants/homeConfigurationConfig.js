import { EXPERIENCE_IDS } from './experienceConfig.js'

/**
 * Pure room configuration, optional room, individual space variant, and
 * dimension validation helpers for AUREVA Virtual Home Visit — Step 3.
 * Zero JSX/image/Three imports so rules are directly testable in Node/Vitest.
 */

export const OPTIONAL_ROOM_CATALOG = Object.freeze([
  { roomId: 'opt-home-office', roomName: 'Home Office', roomType: 'workspace' },
  { roomId: 'opt-study-room', roomName: 'Study Room', roomType: 'study' },
  { roomId: 'opt-guest-room', roomName: 'Guest Room', roomType: 'bedroom' },
  { roomId: 'opt-additional-living', roomName: 'Additional Living Area', roomType: 'living-room' },
  { roomId: 'opt-dining-area', roomName: 'Dining Area', roomType: 'dining-room' },
])

export const INDIVIDUAL_SPACE_CONFIGS = Object.freeze({
  [EXPERIENCE_IDS.HOME_OFFICE]: {
    title: 'Configure Your Home Office',
    subtitle: 'Choose a workspace size that fits your routine and focus.',
    roomType: 'workspace',
    defaultRoomName: 'Home Office',
    options: [
      { id: 'compact-office', label: 'Compact Home Office', description: 'Ideal for a focused desk, ergonomic chair, and slim vertical storage.' },
      { id: 'standard-office', label: 'Standard Home Office', description: 'Balanced room for a full desk, bookshelf, and comfortable seating.' },
      { id: 'spacious-office', label: 'Spacious Home Office', description: 'Generous studio supporting an executive desk, library wall, and lounge chair.' },
    ],
  },
  [EXPERIENCE_IDS.LIVING_ROOM]: {
    title: 'Configure Your Living Room',
    subtitle: 'Tell us the scale of your living area so we can prepare the right seating plan.',
    roomType: 'living-room',
    defaultRoomName: 'Living Room',
    options: [
      { id: 'compact-living', label: 'Compact Living Room', description: 'Cozy seating with a 2–3 seater sofa, coffee table, and sleek console.' },
      { id: 'standard-living', label: 'Standard Living Room', description: 'Welcoming layout pairing a full sofa, accent chair, coffee & side tables.' },
      { id: 'spacious-living', label: 'Spacious Living Room', description: 'Expansive gathering lounge with layered seating, accent chairs, and storage.' },
    ],
  },
  [EXPERIENCE_IDS.BEDROOM]: {
    title: 'Configure Your Bedroom',
    subtitle: 'Select the type of bedroom you would like our consultant to design.',
    roomType: 'bedroom',
    defaultRoomName: 'Bedroom',
    options: [
      { id: 'master-bedroom', label: 'Master Bedroom', description: 'Serene primary suite with king-size bed, wardrobe, and bedside tables.' },
      { id: 'guest-bedroom', label: 'Guest Bedroom', description: 'Inviting, clutter-free sanctuary tailored for comfort and smart storage.' },
      { id: 'childrens-bedroom', label: "Children's Bedroom", description: 'Practical, cheerful room balancing sleep, study, and easy storage.' },
    ],
  },
  [EXPERIENCE_IDS.DINING_ROOM]: {
    title: 'Configure Your Dining Room',
    subtitle: 'Pick the dining capacity that matches your everyday meals and gatherings.',
    roomType: 'dining-room',
    defaultRoomName: 'Dining Room',
    options: [
      { id: 'dining-2-4', label: '2–4 Seater Dining Space', description: 'Intimate everyday dining arrangement ideal for compact homes.' },
      { id: 'dining-4-6', label: '4–6 Seater Dining Space', description: 'Versatile family dining area with room for a sideboard or mirror.' },
      { id: 'dining-6-8', label: '6–8 Seater Dining Space', description: 'Generous hosting space suited to large gatherings and statement lighting.' },
    ],
  },
  [EXPERIENCE_IDS.OTHER_SPACE]: {
    title: 'Configure Your Custom Space',
    subtitle: 'Select an approximate room size and share any details you would like us to know.',
    roomType: 'other-space',
    defaultRoomName: 'Custom Space',
    options: [
      { id: 'small-space', label: 'Small', description: 'Compact nook or corner ideal for minimal, multifunctional pieces.' },
      { id: 'medium-space', label: 'Medium', description: 'Standard-sized room accommodating a balanced furniture arrangement.' },
      { id: 'large-space', label: 'Large', description: 'Spacious area suited for layered furniture and focal statement pieces.' },
    ],
  },
})

function mapCategoryToRoomType(category = '') {
  switch (category) {
    case 'living':
    case 'lounge':
      return 'living-room'
    case 'bedroom':
      return 'bedroom'
    case 'dining':
      return 'dining-room'
    case 'workspace':
      return 'workspace'
    case 'kitchen':
      return 'kitchen'
    case 'bathroom':
      return 'bathroom'
    default:
      return 'other-space'
  }
}

export function buildRequiredRoomsForLayout(layout) {
  if (!layout) return []
  const seen = new Set()
  const rooms = []

  for (const r of layout.rooms || []) {
    const id = String(r.id || '').trim()
    if (!id || seen.has(id)) continue
    seen.add(id)
    rooms.push({
      roomId: id,
      roomName: r.name,
      roomType: mapCategoryToRoomType(r.category),
      required: true,
    })
  }
  return rooms
}

export function mergeUniqueRooms(requiredRooms = [], optionalRooms = []) {
  const seen = new Set()
  const merged = []
  for (const r of [...requiredRooms, ...optionalRooms]) {
    if (!r || !r.roomId || seen.has(r.roomId)) continue
    seen.add(r.roomId)
    merged.push(r)
  }
  return merged
}

export function buildCustomOptionalRoom(rawName = '') {
  const clean = String(rawName || '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50)
  if (clean.length < 2) return null
  const slug = clean
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return {
    roomId: `opt-custom-${slug || 'space'}`,
    roomName: clean,
    roomType: 'other-space',
    required: false,
    isCustom: true,
  }
}

export function sanitizeOptionalRooms(raw) {
  if (!Array.isArray(raw)) return []
  const seen = new Set()
  const valid = []
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue
    const roomId = String(entry.roomId || '').trim().slice(0, 64)
    const roomName = String(entry.roomName || '').trim().slice(0, 60)
    if (!roomId || !roomName || seen.has(roomId)) continue
    seen.add(roomId)
    valid.push({
      roomId,
      roomName,
      roomType: String(entry.roomType || 'other-space').trim().slice(0, 40),
      required: false,
      isCustom: Boolean(entry.isCustom),
    })
  }
  return valid
}

export function sanitizeDimensionValue(raw) {
  if (raw === '' || raw === null || raw === undefined) return ''
  const num = Number(raw)
  if (!Number.isFinite(num) || num <= 0 || num > 100) return ''
  return String(Math.round(num * 10) / 10)
}

export function sanitizeRoomDimensions(raw) {
  if (!raw || typeof raw !== 'object') return { length: '', width: '', height: '', unit: 'ft' }
  return {
    length: sanitizeDimensionValue(raw.length),
    width: sanitizeDimensionValue(raw.width),
    height: sanitizeDimensionValue(raw.height),
    unit: raw.unit === 'm' ? 'm' : 'ft',
  }
}

export function buildHomeConfigurationRecord({
  experienceType,
  homeType = null,
  spaceVariant = null,
  customSpaceName = '',
  customSpaceDescription = '',
  requiredRooms = [],
  optionalRooms = [],
  roomDimensions = {},
  additionalRequirements = '',
}) {
  const safeDims = sanitizeRoomDimensions(roomDimensions)
  const hasAnyDim = Boolean(safeDims.length || safeDims.width || safeDims.height)

  return {
    experienceType: experienceType || EXPERIENCE_IDS.COMPLETE_HOME,
    homeType: experienceType === EXPERIENCE_IDS.COMPLETE_HOME ? homeType || null : null,
    spaceVariant: experienceType !== EXPERIENCE_IDS.COMPLETE_HOME ? spaceVariant || null : null,
    customSpaceName:
      experienceType === EXPERIENCE_IDS.OTHER_SPACE ? String(customSpaceName || '').trim() : null,
    customSpaceDescription:
      experienceType === EXPERIENCE_IDS.OTHER_SPACE
        ? String(customSpaceDescription || '').trim().slice(0, 400)
        : '',
    rooms: mergeUniqueRooms(requiredRooms, optionalRooms),
    optionalRooms: sanitizeOptionalRooms(optionalRooms),
    roomDimensions: hasAnyDim ? safeDims : {},
    additionalRequirements: String(additionalRequirements || '').trim().slice(0, 500),
  }
}

export function getIndividualSpaceConfig(experienceType) {
  return INDIVIDUAL_SPACE_CONFIGS[experienceType] || null
}

export function isIndividualSpaceExperience(experienceType) {
  return Boolean(experienceType && INDIVIDUAL_SPACE_CONFIGS[experienceType])
}
