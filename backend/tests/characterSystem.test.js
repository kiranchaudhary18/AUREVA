import fs from 'fs'
import { describe, expect, it } from 'vitest'
import {
  CHARACTER_STATES,
  CONSULTANT_CONFIG,
  getConsultantPlacement,
  resolveClipName,
  shouldShowConsultant,
} from '../../Frontend/src/features/exploreHome/constants/characterConfig.js'
import { ENTRANCE_STATES } from '../../Frontend/src/features/exploreHome/constants/entranceFlow.js'
import { getExteriorConfig } from '../../Frontend/src/features/exploreHome/constants/exteriorConfig.js'
import { HOME_TYPES } from '../../Frontend/src/features/exploreHome/constants/homeLayouts.js'

describe('AUREVA Virtual Home Visit – Step 6 Human Representative Character', () => {
  it('hides the consultant until the door is open or readyForWelcome', () => {
    expect(shouldShowConsultant(ENTRANCE_STATES.EXTERIOR_OVERVIEW)).toBe(false)
    expect(shouldShowConsultant(ENTRANCE_STATES.ENTRANCE_APPROACH)).toBe(false)
    expect(shouldShowConsultant(ENTRANCE_STATES.WAITING_AT_DOOR)).toBe(false)
    expect(shouldShowConsultant(ENTRANCE_STATES.DOORBELL_PRESSED)).toBe(false)
    expect(shouldShowConsultant(ENTRANCE_STATES.DOOR_OPENING)).toBe(false)
    expect(shouldShowConsultant(ENTRANCE_STATES.DOOR_OPEN)).toBe(true)
    expect(shouldShowConsultant(ENTRANCE_STATES.READY_FOR_WELCOME)).toBe(true)
  })

  it('positions the consultant accurately on the threshold clear of the door hinge across all home types', () => {
    expect(CONSULTANT_CONFIG.targetHeightMeters).toBeGreaterThan(1.65)
    expect(CONSULTANT_CONFIG.targetHeightMeters).toBeLessThan(1.9)

    for (const type of Object.values(HOME_TYPES)) {
      const cfg = getExteriorConfig(type)
      const placement = getConsultantPlacement(cfg.entrance, cfg.footprint.plinthHeight)
      expect(placement.position[1]).toBe(cfg.footprint.plinthHeight)
      // Must stand clear of the front door frame & facing visitor
      expect(placement.position[2]).toBeGreaterThan(0.22)
      // Realistic clearance under door height
      expect(CONSULTANT_CONFIG.targetHeightMeters).toBeLessThan(
        cfg.entrance.doorHeight - 0.35,
      )
      // Left-hinged door places consultant slightly right of center (+x)
      if (cfg.entrance.hingeSide === 'left') {
        expect(placement.position[0]).toBeGreaterThan(0)
      }
    }
  })

  it('resolves Mixamo/GLTF animation clip names honestly and returns null when missing', () => {
    const clips = ['Armature|mixamo.com|Standing_Idle', 'Armature|Waving', 'Walk']
    expect(resolveClipName(clips, CHARACTER_STATES.IDLE)).toBe(
      'Armature|mixamo.com|Standing_Idle',
    )
    expect(resolveClipName(clips, CHARACTER_STATES.GREETING)).toBe('Armature|Waving')
    expect(resolveClipName(clips, CHARACTER_STATES.WALKING)).toBe('Walk')
    // Missing clip MUST honestly return null
    expect(resolveClipName(clips, CHARACTER_STATES.TALKING)).toBeNull()
    expect(resolveClipName([], CHARACTER_STATES.IDLE)).toBeNull()
  })

  it('does not add dialogue UI, LLM chat, voice, or family characters yet', () => {
    const repSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/characters/AUREVARepresentative.jsx',
      'utf8',
    )
    const modelSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/characters/CharacterModel.jsx',
      'utf8',
    )
    expect(repSrc).not.toMatch(/DialogueBox|consultation|speechSynthesis|FamilyCharacter/i)
    expect(modelSrc).not.toMatch(/DialogueBox|consultation|speechSynthesis|FamilyCharacter/i)
  })
})
