import fs from 'fs'
import { describe, expect, it } from 'vitest'
import {
  buildCustomizationEntry,
  buildProductComparisonRows,
  getSupportedCustomizationCapabilities,
  sanitizeCustomizations,
} from '../../Frontend/src/features/exploreHome/constants/customizationConfig.js'

describe('AUREVA Virtual Home Visit – Step 14 Customization & Live Comparison', () => {
  it('reports genuinely supported customization capabilities and honest limitations', () => {
    const arlo = {
      slug: 'arlo-lounge-sofa',
      colorOptions: [{ name: 'Beige' }, { name: 'Grey' }, { name: 'Brown' }],
      variants: [],
    }
    const caps = getSupportedCustomizationCapabilities(arlo)
    expect(caps.supportsColor).toBe(true)
    expect(caps.supportsVariants).toBe(false)
    expect(caps.surfaceLabel).toBe('Upholstery Fabric')
    expect(caps.isVisualApproximation).toBe(true)
    expect(caps.unsupportedNotice).toMatch(/color approximation/i)

    const unmapped = getSupportedCustomizationCapabilities({
      slug: 'unmapped-piece',
      colorOptions: [],
      variants: [],
    })
    expect(unmapped.supportsColor).toBe(false)
    expect(unmapped.unsupportedNotice).toMatch(/not yet have a mapped 3D material/i)
  })

  it('builds side-by-side comparison rows strictly from verified product data', () => {
    const rows = buildProductComparisonRows([
      {
        mongoId: '1',
        slug: 'arlo-lounge-sofa',
        name: 'Arlo Lounge Sofa',
        price: 48999,
        category: 'Living Room',
        material: 'Fabric',
        dimensions: '220 × 90 × 82 cm',
        colorOptions: [{ name: 'Beige' }, { name: 'Grey' }],
        inStock: true,
        stockCount: 12,
      },
      {
        mongoId: '2',
        slug: 'nordic-oak-coffee-table',
        name: 'Nordic Oak Coffee Table',
        price: 12499,
        category: 'Living Room',
        material: '',
        dimensions: '',
        colorOptions: [],
        inStock: false,
        stockCount: 0,
      },
    ])

    expect(rows).toHaveLength(2)
    expect(rows[0].price).toBe(48999)
    expect(rows[0].colors).toBe('Beige, Grey')
    expect(rows[1].material).toBe('Not specified')
    expect(rows[1].dimensions).toBe('Not specified')
    expect(rows[1].availability).toBe('Out of Stock')
  })

  it('builds and sanitizes persisted customization records safely', () => {
    const entry = buildCustomizationEntry({
      furnitureId: 'living-sofa-01',
      productSlug: 'arlo-lounge-sofa',
      selectedColor: 'Grey',
      selectedMaterial: 'Fabric',
      originalColor: 'Beige',
      originalMaterial: 'Fabric',
    })
    expect(entry.selectedColor).toBe('Grey')
    expect(entry.originalColor).toBe('Beige')

    const clean = sanitizeCustomizations({ 'living-sofa-01': entry, bad: 'invalid' })
    expect(clean['living-sofa-01'].selectedColor).toBe('Grey')
    expect(clean.bad).toBeUndefined()

    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    expect(navSrc).not.toContain('/explore-home')
  })
})
