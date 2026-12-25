import { getHomeLayoutByType, HOME_TYPES } from './homeLayouts.js'

/**
 * Pure reusable configuration for the AUREVA Room-by-Room Guided Tour (Step 11).
 * Dynamically derives tour stops ONLY from rooms that actually exist in the
 * selected home layout (1 BHK, 2 BHK, 3 BHK, 4 BHK, Luxury Villa).
 *
 * Pure JS module (zero JSX/Three imports) for direct Node/Vitest validation.
 */

export const ROOM_TOUR_DIALOGUES = Object.freeze({
  living: {
    intro:
      'Yeh hamara living area hai. Yahan aap family ke saath relax kar sakte hain. Chaliye dekhte hain ki kaunsa sofa aur coffee table aapke space ke liye perfect rahega.',
    question: 'Kya aap seating ko cozy conversational layout mein rakhna chahenge ya open spacious feel?',
    storageTip: 'Consider a sleek console or sideboard along the feature wall for concealed everyday storage.',
  },
  bedroom: {
    intro:
      'Ab chaliye bedroom dekhte hain. Yahan comfort ke saath storage aur space planning bhi important hai.',
    question: 'Is bedroom mein aap soft upholstered headboard pasand karenge ya warm solid wood finish?',
    storageTip: 'Tall sliding or hinged wardrobes plus bedside drawers keep bedroom clutter completely tucked away.',
  },
  'master-bedroom': {
    intro:
      'Yeh aapka Master Bedroom sanctuary hai — restful textures, warm lighting aur balanced proportions ke saath.',
    question: 'Kya aap master suite mein calm neutral tones rakhna chahenge ya deeper walnut accents?',
    storageTip: 'Full-height wardrobe niches and twin nightstands maximize storage without shrinking walking space.',
  },
  'guest-bedroom': {
    intro:
      'Yeh secondary ya guest bedroom hai. Compact aur welcoming pieces se isse multi-purpose banaya ja sakta hai.',
    question: 'Kya ye room mainly guests ke liye rahega ya kabhi study corner ki tarah bhi use hoga?',
    storageTip: 'Compact nightstands and modular vertical storage preserve generous floor circulation.',
  },
  dining: {
    intro:
      'Yeh dining area hai. Aapke family size ke according hum suitable dining table explore kar sakte hain.',
    question: 'Aap rozana kitne logon ke liye comfortable dining seating chahte hain?',
    storageTip: 'A fluted sideboard near the dining table keeps serveware and table linens neatly organized.',
  },
  kitchen: {
    intro:
      'Yeh kitchen zone ka layout overview hai. Smart workflow aur easy-maintenance surfaces is space ko effortless banate hain.',
    question: 'Kya aap kitchen mein breakfast counter ya open dining connection prefer karenge?',
    storageTip: 'Overhead pantry cabinets and tall pull-out units maximize vertical kitchen capacity.',
  },
  bathroom: {
    intro:
      'Yeh bathroom zone hai. Calm stone-toned finishes aur warm minimal vanity storage isse spa-like feel dete hain.',
    question: 'Kya aap matte neutral hardware ya brushed brass accents prefer karte hain?',
    storageTip: 'Under-vanity drawers and mirrored wall cabinets keep essentials tidy.',
  },
  workspace: {
    intro:
      'Agar aap ghar se kaam karte hain, toh yahan ek comfortable workspace design kar sakte hain.',
    question: 'Aapko desk ke saath open bookshelf zyada useful lagegi ya closed storage credenza?',
    storageTip: 'Pairing a wide desk with vertical shelving keeps documents and devices neatly within reach.',
  },
  lounge: {
    intro:
      'Yeh family lounge corner hai — quiet evening chai, reading aur casual conversations ke liye ideal space.',
    question: 'Kya aap yahan soft lounge chairs prefer karenge ya plush modular sofa seating?',
    storageTip: 'A low sculptural credenza anchors media essentials and display books gracefully.',
  },
  balcony: {
    intro:
      'Yeh outdoor balcony sit-out zone hai, jahan fresh air ke saath minimal weather-ready seating achhi lagti hai.',
    question: 'Kya aap balcony ko morning coffee nook banana chahte hain?',
    storageTip: 'Compact side tables and planters keep balconies airy and uncluttered.',
  },
  entrance: {
    intro:
      'Yeh aapke ghar ka welcoming entrance foyer hai — console table aur soft lighting pehla impression banate hain.',
    question: 'Kya aap entry area mein statement mirror aur slim console rakhna chahenge?',
    storageTip: 'A slim console with drawers neatly holds keys and daily essentials.',
  },
})

export const ROOM_INTERACTION_POINTS = Object.freeze({
  living: ['Sofa Area', 'Coffee Table Area', 'TV Unit Area', 'Accent Chair Area'],
  lounge: ['Lounge Seating Area', 'Side Table Area', 'Reading Corner'],
  bedroom: ['Bed Area', 'Wardrobe Area', 'Bedside Table Area', 'Dressing Area'],
  'master-bedroom': ['King Bed Area', 'Wardrobe Area', 'Bedside Table Area', 'Dressing Area'],
  'guest-bedroom': ['Bed Area', 'Bedside Table Area', 'Compact Wardrobe Area'],
  dining: ['Dining Table Area', 'Dining Chair Area', 'Storage Cabinet Area'],
  workspace: ['Desk Area', 'Office Chair Area', 'Bookshelf Area'],
  kitchen: ['Prep Counter Zone', 'Storage Cabinet Zone', 'Dining Pass-Through'],
  bathroom: ['Vanity Zone', 'Mirror & Lighting Zone', 'Linen Storage Zone'],
  balcony: ['Seating Corner', 'Planter Edge'],
  entrance: ['Console Zone', 'Mirror & Lighting Zone'],
})

const SCENE_ROOM_MAP = {
  living: 'living-room',
  lounge: 'living-room',
  entrance: 'living-room',
  balcony: 'living-room',
  bedroom: 'bedroom',
  'master-bedroom': 'bedroom',
  'guest-bedroom': 'bedroom',
  dining: 'dining-room',
  kitchen: 'dining-room',
  bathroom: 'bedroom',
  workspace: 'workspace',
}

const PREF_TO_ROOM_CATEGORIES = {
  'living-sofa': ['living', 'lounge'],
  bedroom: ['bedroom', 'master-bedroom', 'guest-bedroom'],
  dining: ['dining'],
  'home-office': ['workspace'],
}

// Standing consultant waypoints positioned safely clear of furniture inside each live 3D room
export const CONSULTANT_ROOM_WAYPOINTS = Object.freeze({
  'living-room': { position: [-0.92, 0.02, 3.9], rotationY: 0.38 },
  bedroom: { position: [-1.45, 0.02, -1.65], rotationY: 0.45 },
  'dining-room': { position: [1.35, 0.02, 4.35], rotationY: -0.45 },
  workspace: { position: [1.45, 0.02, -1.75], rotationY: 0.42 },
})

function resolveTourCategory(room) {
  const lowerName = String(room.name || '').toLowerCase()
  if (room.category === 'bedroom') {
    if (lowerName.includes('master')) return 'master-bedroom'
    if (lowerName.includes('guest')) return 'guest-bedroom'
    return 'bedroom'
  }
  return room.category || 'living'
}

/**
 * Generates an ordered, layout-accurate guided tour strictly from rooms present
 * in the selected home layout, prioritizing spaces matching user preferences.
 */
export function buildTourStopsForLayout(homeType = HOME_TYPES.BHK_2, preferences = {}) {
  const layout = getHomeLayoutByType(homeType) || getHomeLayoutByType(HOME_TYPES.BHK_2)
  if (!layout || !Array.isArray(layout.rooms)) return []

  const preferredCategories = new Set()
  for (const catKey of preferences?.furnitureCategories || []) {
    for (const mapped of PREF_TO_ROOM_CATEGORIES[catKey] || []) {
      preferredCategories.add(mapped)
    }
  }
  const wantsStorage = (preferences?.specialRequirements || []).includes('more-storage')
  const hasBudget = Boolean(preferences?.budgetRange && preferences.budgetRange !== 'undecided')

  const rawStops = layout.rooms.map((room, originalIndex) => {
    const tourCategory = resolveTourCategory(room)
    const dialogueData =
      ROOM_TOUR_DIALOGUES[tourCategory] ||
      ROOM_TOUR_DIALOGUES[room.category] ||
      ROOM_TOUR_DIALOGUES.living
    const sceneRoomId = SCENE_ROOM_MAP[tourCategory] || 'living-room'
    const hasDedicated3DRoom = ['living', 'lounge', 'bedroom', 'master-bedroom', 'guest-bedroom', 'dining', 'workspace'].includes(
      tourCategory,
    )
    const isPrioritized = preferredCategories.has(tourCategory)

    const preferenceNotes = []
    if (isPrioritized) preferenceNotes.push('Prioritized from your consultation preferences')
    if (wantsStorage && dialogueData.storageTip) preferenceNotes.push(dialogueData.storageTip)
    if (hasBudget && ['living', 'bedroom', 'master-bedroom', 'dining', 'workspace'].includes(tourCategory)) {
      preferenceNotes.push('Keep your approximate budget preference in mind while reviewing options.')
    }

    return {
      stopId: room.id,
      roomId: room.id,
      displayName: room.name,
      category: tourCategory,
      sceneRoomId,
      hasDedicated3DRoom,
      isPrioritized,
      originalIndex,
      intro: dialogueData.intro,
      optionalQuestion: dialogueData.question,
      preferenceNotes,
      interactionPoints: ROOM_INTERACTION_POINTS[tourCategory] || [],
      consultantWaypoint:
        CONSULTANT_ROOM_WAYPOINTS[sceneRoomId] ||
        CONSULTANT_ROOM_WAYPOINTS['living-room'],
    }
  })

  // Order: Living Room first -> Preference-prioritized rooms -> Remaining rooms in layout order
  return rawStops.sort((a, b) => {
    const aIsLiving = a.category === 'living' ? 0 : 1
    const bIsLiving = b.category === 'living' ? 0 : 1
    if (aIsLiving !== bIsLiving) return aIsLiving - bIsLiving

    const aPrio = a.isPrioritized ? 0 : 1
    const bPrio = b.isPrioritized ? 0 : 1
    if (aPrio !== bPrio) return aPrio - bPrio

    return a.originalIndex - b.originalIndex
  })
}
