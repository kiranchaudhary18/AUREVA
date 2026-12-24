import fs from 'fs'
import { describe, expect, it } from 'vitest'
import {
  canTransitionEntrance,
  ENTRANCE_STATES,
  getDoorOpenAngle,
  transitionEntranceState,
} from '../../Frontend/src/features/exploreHome/constants/entranceFlow.js'
import { getExteriorConfig } from '../../Frontend/src/features/exploreHome/constants/exteriorConfig.js'
import { HOME_TYPES } from '../../Frontend/src/features/exploreHome/constants/homeLayouts.js'

describe('AUREVA Virtual Home Visit – Step 5 Main Entrance, Doorbell & Door Opening', () => {
  it('follows the valid entrance state sequence and blocks invalid/duplicate transitions', () => {
    expect(
      canTransitionEntrance(
        ENTRANCE_STATES.EXTERIOR_OVERVIEW,
        ENTRANCE_STATES.ENTRANCE_APPROACH,
      ),
    ).toBe(true)
    expect(
      canTransitionEntrance(
        ENTRANCE_STATES.EXTERIOR_OVERVIEW,
        ENTRANCE_STATES.DOORBELL_PRESSED,
      ),
    ).toBe(false)
    expect(
      canTransitionEntrance(
        ENTRANCE_STATES.EXTERIOR_OVERVIEW,
        ENTRANCE_STATES.DOOR_OPENING,
      ),
    ).toBe(false)

    // Full valid sequence
    let state = ENTRANCE_STATES.EXTERIOR_OVERVIEW
    state = transitionEntranceState(state, ENTRANCE_STATES.ENTRANCE_APPROACH)
    expect(state).toBe(ENTRANCE_STATES.ENTRANCE_APPROACH)
    state = transitionEntranceState(state, ENTRANCE_STATES.WAITING_AT_DOOR)
    expect(state).toBe(ENTRANCE_STATES.WAITING_AT_DOOR)
    state = transitionEntranceState(state, ENTRANCE_STATES.DOORBELL_PRESSED)
    expect(state).toBe(ENTRANCE_STATES.DOORBELL_PRESSED)
    // Duplicate doorbell click must NOT re-enter or skip directly to ready
    expect(transitionEntranceState(state, ENTRANCE_STATES.DOORBELL_PRESSED)).toBe(
      ENTRANCE_STATES.DOORBELL_PRESSED,
    )
    expect(transitionEntranceState(state, ENTRANCE_STATES.READY_FOR_WELCOME)).toBe(
      ENTRANCE_STATES.DOORBELL_PRESSED,
    )
    state = transitionEntranceState(state, ENTRANCE_STATES.DOOR_OPENING)
    state = transitionEntranceState(state, ENTRANCE_STATES.DOOR_OPEN)
    state = transitionEntranceState(state, ENTRANCE_STATES.READY_FOR_WELCOME)
    expect(state).toBe(ENTRANCE_STATES.READY_FOR_WELCOME)

    // Back to overview works cleanly from ready state
    state = transitionEntranceState(state, ENTRANCE_STATES.EXTERIOR_OVERVIEW)
    expect(state).toBe(ENTRANCE_STATES.EXTERIOR_OVERVIEW)
  })

  it('computes inward hinge pivot angles correctly for left and right hinges', () => {
    const leftAngle = getDoorOpenAngle('left', 102)
    const rightAngle = getDoorOpenAngle('right', 102)
    expect(leftAngle).toBeLessThan(0)
    expect(rightAngle).toBeGreaterThan(0)
    expect(Math.abs(leftAngle)).toBeCloseTo(rightAngle, 6)
    // Clamped safely within realistic swing bounds
    expect(Math.abs(getDoorOpenAngle('left', 360))).toBeLessThanOrEqual(
      (120 * Math.PI) / 180 + 0.0001,
    )
  })

  it('configures hinge sides and doorOpen push-in camera safely for all five home types', () => {
    for (const type of Object.values(HOME_TYPES)) {
      const cfg = getExteriorConfig(type)
      expect(['left', 'right']).toContain(cfg.entrance.hingeSide)
      expect(cfg.entrance.openAngleDeg).toBeGreaterThanOrEqual(90)
      expect(cfg.camera.doorOpen.position[2]).toBeLessThan(
        cfg.camera.entrance.position[2],
      )
      expect(cfg.camera.doorOpen.position[2]).toBeGreaterThan(
        cfg.footprint.depth / 2 + cfg.entrance.porchDepth,
      )
    }
  })

  it('does not introduce consultant/family characters or dialogue in Step 5', () => {
    const entranceSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/exterior/HouseEntrance.jsx',
      'utf8',
    )
    const viewSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/exterior/HouseExteriorView.jsx',
      'utf8',
    )
    expect(entranceSrc).not.toMatch(/AurevaConsultant|FamilyCharacter|DialogueBox|useGLTF/)
    expect(viewSrc).not.toMatch(/AurevaConsultant|FamilyCharacter|DialogueBox/)
  })
})
