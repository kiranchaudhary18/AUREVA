import fs from 'fs'
import { describe, expect, it } from 'vitest'
import {
  findAssetForProductSlug,
  getBudgetCeiling,
  getRoomProductCategory,
  rankProductsByPreferences,
  ROOM_PRODUCT_CATEGORIES,
} from '../../Frontend/src/features/exploreHome/constants/roomProductMapping.js'

describe('AUREVA Virtual Home Visit – Step 12 Real Product Discovery', () => {
  it('maps each virtual room to its real MongoDB category slug', () => {
    expect(ROOM_PRODUCT_CATEGORIES['living-room'].categorySlug).toBe('living')
    expect(ROOM_PRODUCT_CATEGORIES.bedroom.categorySlug).toBe('bedroom')
    expect(ROOM_PRODUCT_CATEGORIES['dining-room'].categorySlug).toBe('dining')
    expect(ROOM_PRODUCT_CATEGORIES.workspace.categorySlug).toBe('office')
    expect(ROOM_PRODUCT_CATEGORIES.balcony.categorySlug).toBe('outdoor')
    expect(getRoomProductCategory('unknown').categorySlug).toBe('living')
  })

  it('ranks live products strictly by budget, colour, and stock without mutating prices', () => {
    const sample = [
      {
        slug: 'arlo-lounge-sofa',
        name: 'Arlo Lounge Sofa',
        price: 48999,
        inStock: true,
        stockCount: 12,
        colorOptions: [{ name: 'Beige', hex: '#E4D5C2' }],
      },
      {
        slug: 'luxury-expensive-sofa',
        name: 'Grand Sofa',
        price: 95000,
        inStock: true,
        stockCount: 4,
        colorOptions: [{ name: 'Black', hex: '#29251F' }],
      },
      {
        slug: 'camden-wardrobe',
        name: 'Camden Wardrobe',
        price: 68999,
        inStock: false,
        stockCount: 0,
        colorOptions: [{ name: 'Beige', hex: '#E4D5C2' }],
      },
    ]

    expect(getBudgetCeiling('25k-50k')).toBe(50000)

    const ranked = rankProductsByPreferences(
      sample,
      { budgetRange: '25k-50k', colorPreferences: ['warm-beige'] },
      'living-room',
    )

    expect(ranked.exactMatchCount).toBe(1)
    expect(ranked.usedFallbackAlternatives).toBe(false)
    expect(ranked.items[0].product.slug).toBe('arlo-lounge-sofa')
    expect(ranked.items[0].product.price).toBe(48999)
    expect(ranked.items[0].linkedAsset?.furnitureId).toBe('living-sofa-01')
  })

  it('honestly reports when no exact filter match exists and surfaces closest alternatives', () => {
    const sample = [
      {
        slug: 'forma-dining-table',
        name: 'Forma Dining Table',
        price: 38999,
        inStock: true,
        stockCount: 7,
        colorOptions: [{ name: 'Brown', hex: '#684B38' }],
      },
    ]

    const ranked = rankProductsByPreferences(
      sample,
      { budgetRange: 'under-25k', colorPreferences: ['white-cream'] },
      'dining-room',
    )

    expect(ranked.exactMatchCount).toBe(0)
    expect(ranked.usedFallbackAlternatives).toBe(true)
    expect(ranked.consultantNote).toMatch(/closest available/i)
    expect(findAssetForProductSlug('forma-dining-table')?.roomId).toBe('dining-room')
  })

  it('does not create duplicate fake catalogues or alter navbar/footer', () => {
    const panelSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/features/exploreHome/components/discovery/RoomProductDiscoveryPanel.jsx',
      'utf8',
    )
    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    expect(panelSrc).not.toMatch(/₹\d+,\d+/)
    expect(navSrc).not.toContain('/explore-home')
  })
})
