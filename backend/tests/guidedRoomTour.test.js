import fs from 'fs'
import { describe, expect, it } from 'vitest'
import { HOME_TYPES } from '../../Frontend/src/features/exploreHome/constants/homeLayouts.js'
import {
  buildTourStopsForLayout,
  ROOM_TOUR_DIALOGUES,
} from '../../Frontend/src/features/exploreHome/constants/roomTourConfig.js'

describe('AUREVA Virtual Home Visit – Step 11 Room-by-Room Guided Tour', () => {
  it('builds tour stops accurately for all five layouts without inventing missing rooms', () => {
    const oneBhk = buildTourStopsForLayout(HOME_TYPES.BHK_1)
    const twoBhk = buildTourStopsForLayout(HOME_TYPES.BHK_2)
    const threeBhk = buildTourStopsForLayout(HOME_TYPES.BHK_3)
    const fourBhk = buildTourStopsForLayout(HOME_TYPES.BHK_4)
    const villa = buildTourStopsForLayout(HOME_TYPES.VILLA)

    // 1 BHK must NOT display a workspace or dining room stop
    expect(oneBhk.some((s) => s.category === 'workspace')).toBe(false)
    expect(oneBhk.some((s) => s.category === 'dining')).toBe(false)
    expect(oneBhk.length).toBe(4)

    // 2 BHK has 6 configured rooms, starting with Living Room
    expect(twoBhk[0].category).toBe('living')
    expect(twoBhk.length).toBe(6)

    // 3 BHK & 4 BHK scale appropriately
    expect(threeBhk.length).toBe(9)
    expect(fourBhk.length).toBe(11)

    // Villa includes workspace, dining, and family lounge
    expect(villa.some((s) => s.category === 'workspace')).toBe(true)
    expect(villa.some((s) => s.category === 'dining')).toBe(true)
    expect(villa.some((s) => s.category === 'lounge')).toBe(true)
  })

  it('prioritizes rooms matching user consultation preferences and surfaces storage tips', () => {
    const villaStops = buildTourStopsForLayout(HOME_TYPES.VILLA, {
      furnitureCategories: ['home-office'],
      specialRequirements: ['more-storage'],
      budgetRange: '50k-100k',
    })

    // Living room stays first, then Workspace prioritized second
    expect(villaStops[0].category).toBe('living')
    expect(villaStops[1].category).toBe('workspace')
    expect(villaStops[1].isPrioritized).toBe(true)
    expect(villaStops[1].preferenceNotes.some((n) => /storage|vertical/i.test(n))).toBe(true)
  })

  it('provides distinct room-specific introductions and configured interaction zones', () => {
    expect(ROOM_TOUR_DIALOGUES.living.intro).not.toBe(ROOM_TOUR_DIALOGUES.bedroom.intro)
    expect(ROOM_TOUR_DIALOGUES.bedroom.intro).not.toBe(ROOM_TOUR_DIALOGUES.dining.intro)
    expect(ROOM_TOUR_DIALOGUES.dining.intro).not.toBe(ROOM_TOUR_DIALOGUES.workspace.intro)

    const villaStops = buildTourStopsForLayout(HOME_TYPES.VILLA)
    const living = villaStops.find((s) => s.category === 'living')
    const office = villaStops.find((s) => s.category === 'workspace')
    expect(living.interactionPoints).toContain('Sofa Area')
    expect(office.interactionPoints).toContain('Desk Area')
  })

  it('keeps /explore-home out of Navbar and Footer', () => {
    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    expect(navSrc).not.toContain('/explore-home')
  })
})
