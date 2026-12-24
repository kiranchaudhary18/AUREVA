import fs from 'fs'
import { describe, expect, it } from 'vitest'
import { HOME_TYPES } from '../../Frontend/src/features/exploreHome/constants/homeLayouts.js'
import {
  canTransitionWelcome,
  getWelcomeWaypoints,
  transitionWelcomeState,
  WELCOME_DIALOGUE,
  WELCOME_SPEAKER,
  WELCOME_STATES,
} from '../../Frontend/src/features/exploreHome/constants/welcomeFlow.js'

describe('AUREVA Virtual Home Visit – Step 7 Representative Welcome & Entry Flow', () => {
  it('follows the valid welcome state flow and prevents invalid jumps', () => {
    let s = WELCOME_STATES.IDLE
    s = transitionWelcomeState(s, WELCOME_STATES.REPRESENTATIVE_GREETING)
    expect(s).toBe(WELCOME_STATES.REPRESENTATIVE_GREETING)

    // Cannot jump from greeting straight to walking without user acknowledgement
    expect(transitionWelcomeState(s, WELCOME_STATES.REPRESENTATIVE_WALKING)).toBe(
      WELCOME_STATES.REPRESENTATIVE_GREETING,
    )

    s = transitionWelcomeState(s, WELCOME_STATES.INVITATION)
    expect(s).toBe(WELCOME_STATES.INVITATION)

    // Branch 1: Look around first -> continue inside -> walking -> arrival
    const lookState = transitionWelcomeState(s, WELCOME_STATES.LOOKING_AROUND)
    expect(lookState).toBe(WELCOME_STATES.LOOKING_AROUND)
    expect(
      canTransitionWelcome(lookState, WELCOME_STATES.USER_CHOICE_ACK),
    ).toBe(true)

    // Branch 2: Go inside directly
    s = transitionWelcomeState(s, WELCOME_STATES.USER_CHOICE_ACK)
    s = transitionWelcomeState(s, WELCOME_STATES.REPRESENTATIVE_WALKING)
    s = transitionWelcomeState(s, WELCOME_STATES.LIVING_ROOM_ARRIVAL)
    expect(s).toBe(WELCOME_STATES.LIVING_ROOM_ARRIVAL)
    s = transitionWelcomeState(s, WELCOME_STATES.COMPLETED)
    expect(s).toBe(WELCOME_STATES.COMPLETED)

    // Skip intro path allowed from greeting/invitation/walking -> livingRoomArrival
    expect(
      canTransitionWelcome(
        WELCOME_STATES.REPRESENTATIVE_GREETING,
        WELCOME_STATES.LIVING_ROOM_ARRIVAL,
      ),
    ).toBe(true)
    expect(
      canTransitionWelcome(
        WELCOME_STATES.INVITATION,
        WELCOME_STATES.LIVING_ROOM_ARRIVAL,
      ),
    ).toBe(true)
  })

  it('includes the exact Namaste greeting and both required selectable options', () => {
    expect(WELCOME_SPEAKER.name).toBe('AUREVA Home Consultant')
    expect(WELCOME_DIALOGUE.greeting.text).toBe(
      'Namaste! AUREVA mein aapka swagat hai. Andar aaiye!',
    )
    expect(WELCOME_DIALOGUE.invitationOptions).toHaveLength(2)
    expect(WELCOME_DIALOGUE.invitationOptions[0].label).toBe("Yes, let's go inside.")
    expect(WELCOME_DIALOGUE.invitationOptions[1].label).toBe(
      "I'd like to look around first.",
    )
  })

  it('provides ordered doorway-to-interior waypoints for all five home types', () => {
    for (const type of Object.values(HOME_TYPES)) {
      const wp = getWelcomeWaypoints(type, 0.48)
      expect(wp.thresholdStart[1]).toBe(0.48)
      expect(wp.doorwayMid[1]).toBe(0.48)
      expect(wp.interiorTarget[1]).toBe(0.48)
      // Must move strictly inward along -Z through the doorway
      expect(wp.thresholdStart[2]).toBeGreaterThan(wp.doorwayMid[2])
      expect(wp.doorwayMid[2]).toBeGreaterThan(wp.interiorTarget[2])
      expect(wp.livingRoomSpot).toHaveLength(3)
    }
  })

  it('does not add AI LLM APIs, voice synthesis, or navbar/footer links', () => {
    const dialogueSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/dialogue/WelcomeDialoguePanel.jsx',
      'utf8',
    )
    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    expect(dialogueSrc).not.toMatch(/openai|speechSynthesis|\/api\/consultation/i)
    expect(navSrc).not.toContain('/explore-home')
  })
})
