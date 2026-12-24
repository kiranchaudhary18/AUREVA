import fs from 'fs'
import { describe, expect, it } from 'vitest'
import {
  EXTERIOR_CONFIGS,
  getExteriorConfig,
} from '../../Frontend/src/features/exploreHome/constants/exteriorConfig.js'
import { HOME_TYPES } from '../../Frontend/src/features/exploreHome/constants/homeLayouts.js'

describe('AUREVA Virtual Home Visit – Step 4 3D House Exterior', () => {
  it('provides distinct exterior configurations for all five home types', () => {
    const types = Object.values(HOME_TYPES)
    expect(types).toHaveLength(5)

    const widths = new Set()
    for (const type of types) {
      const cfg = getExteriorConfig(type)
      expect(EXTERIOR_CONFIGS[type]).toBeDefined()
      expect(cfg.homeType).toBe(type)
      expect(cfg.buildingLabel).toBeTruthy()
      expect(cfg.architectureStyle).toBeTruthy()
      expect(cfg.welcomeMessage).toBeTruthy()
      expect(cfg.footprint.width).toBeGreaterThan(0)
      expect(cfg.footprint.depth).toBeGreaterThan(0)
      expect(cfg.entrance.doorWidth).toBeGreaterThan(0)
      expect(cfg.entrance.doorHeight).toBeGreaterThan(0)
      expect(cfg.camera.overview.position).toHaveLength(3)
      expect(cfg.camera.entrance.position).toHaveLength(3)
      // Entrance camera must stay cleanly in front of the facade (outside walls)
      expect(cfg.camera.entrance.position[2]).toBeGreaterThan(
        cfg.footprint.depth / 2 + cfg.entrance.porchDepth,
      )
      // Ground camera must never start underground
      expect(cfg.camera.overview.position[1]).toBeGreaterThan(0)
      expect(cfg.camera.entrance.position[1]).toBeGreaterThan(0)
      widths.add(cfg.footprint.width)
    }

    // Each home type has a visually distinct footprint width
    expect(widths.size).toBe(5)
    expect(EXTERIOR_CONFIGS[HOME_TYPES.VILLA].hasWaterFeature).toBe(true)
    expect(EXTERIOR_CONFIGS[HOME_TYPES.BHK_4].hasDoubleHeightAtrium).toBe(true)
    expect(EXTERIOR_CONFIGS[HOME_TYPES.BHK_1].hasWaterFeature).toBe(false)
  })

  it('resolves layout metadata from selectedLayoutId cleanly and falls back safely', () => {
    const villa = getExteriorConfig(null, 'layout-villa-courtyard')
    expect(villa.homeType).toBe(HOME_TYPES.VILLA)
    expect(villa.layout?.title).toBe('Luxury Villa')

    const fallback = getExteriorConfig('unknown-type', 'missing-layout')
    expect(fallback.homeType).toBe(HOME_TYPES.BHK_2)
  })

  it('does not add human characters yet across Step 4–5 exterior components', () => {
    const entranceSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/exterior/HouseEntrance.jsx',
      'utf8',
    )
    const overlaySrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/exterior/HouseExteriorOverlay.jsx',
      'utf8',
    )
    const viewSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/exterior/HouseExteriorView.jsx',
      'utf8',
    )
    expect(entranceSrc).not.toMatch(/AurevaConsultant|FamilyCharacter/)
    expect(overlaySrc).not.toMatch(/AurevaConsultant|FamilyCharacter/i)
    expect(viewSrc).not.toMatch(/AurevaConsultant|FamilyCharacter/)
  })

  it('keeps /explore-home out of Navbar and Footer', () => {
    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    expect(navSrc).not.toContain('/explore-home')
  })
})
