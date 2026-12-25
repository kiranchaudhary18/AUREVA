import fs from 'fs'
import mongoose from 'mongoose'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Product from '../src/models/Product.js'
import {
  generatePersonalizedSummary,
  generatePersonalizedSummaryPdfBuffer,
} from '../src/services/ai/consultationSummaryService.js'
import { generateDesignSummaryPdf } from '../src/utils/simplePdfGenerator.js'
import { consultationSummarySchema } from '../src/validators/consultationValidator.js'
import {
  buildFinalRoomDialogue,
  buildFinalSummaryApiPayload,
  buildFinalTourStops,
  buildTemplateDesignSummary,
} from '../../Frontend/src/features/exploreHome/constants/finalTourConfig.js'

describe('AUREVA Virtual Home Visit – Step 16 Final Home Tour & Summary', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('builds final tour stops prioritizing rooms with selected furniture and grounded dialogues', () => {
    const liveProducts = {
      'arlo-lounge-sofa': { name: 'Arlo Lounge Sofa' },
      'solace-king-bed': { name: 'Solace King Bed' },
    }
    const groups = [
      {
        roomId: 'living-room',
        estimatedSubtotal: 48999,
        entries: [{ productSlug: 'arlo-lounge-sofa', selectedColor: 'Beige', quantity: 1 }],
      },
      {
        roomId: 'bedroom',
        estimatedSubtotal: 54999,
        entries: [{ productSlug: 'solace-king-bed', selectedColor: 'Walnut', quantity: 1 }],
      },
    ]

    const stops = buildFinalTourStops({
      groups,
      exploredRooms: ['dining-room'],
      liveProducts,
      preferences: { specialRequirements: ['more-storage'] },
    })

    expect(stops.map((s) => s.roomId)).toEqual(['living-room', 'bedroom', 'dining-room'])
    expect(stops[0].dialogue).toContain('Beige Arlo Lounge Sofa')
    expect(stops[1].dialogue).toContain('storage requirement')
    expect(stops[2].dialogue).toContain('koi furniture select nahi hua')
  })

  it('generates reliable template fallback summary and strips PII/prices from API payloads', () => {
    const tpl = buildTemplateDesignSummary({
      homeType: '3bhk',
      preferences: { interiorStyle: 'modern-minimal', colorPreferences: ['warm-beige'] },
      groups: [{ roomId: 'living-room', entries: [{ quantity: 2 }] }],
      estimatedTotal: 65000,
    })
    expect(tpl.homeLabel).toBe('3 BHK Residence')
    expect(tpl.summaryText).toContain('2 AUREVA piece(s)')
    expect(tpl.providerUsed).toBe('template-summary')

    const payload = buildFinalSummaryApiPayload({
      homeType: '2bhk',
      exploredRooms: ['living-room'],
      preferences: { interiorStyle: 'luxury-premium' },
      items: [
        {
          productId: 'p1',
          productSlug: 'arlo-lounge-sofa',
          roomId: 'living-room',
          quantity: 1,
          price: 1,
          email: 'secret@example.com',
          position: [1, 2, 3],
        },
      ],
    })
    expect(payload.items[0].price).toBeUndefined()
    expect(payload.items[0].email).toBeUndefined()
    expect(payload.items[0].position).toBeUndefined()

    const parsed = consultationSummarySchema.parse({
      ...payload,
      items: [{ ...payload.items[0], price: 1, discount: 999 }],
    })
    expect(parsed.items[0].price).toBeUndefined()
    expect(parsed.items[0].discount).toBeUndefined()
  })

  it('generates MongoDB-verified AI summary and degrades cleanly to template summary on timeout/failure', async () => {
    const sofaId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011')
    vi.spyOn(Product, 'find').mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue([
          {
            _id: sofaId,
            slug: 'arlo-lounge-sofa',
            name: 'Arlo Lounge Sofa',
            price: 48999,
            stock: 4,
            isActive: true,
            material: 'Fabric',
            availableColors: [{ name: 'Beige' }],
          },
        ]),
      }),
    })

    const request = {
      homeType: '2bhk',
      exploredRooms: ['living-room'],
      preferences: { interiorStyle: 'modern-minimal', colorPreferences: ['warm-beige'] },
      items: [
        { productId: String(sofaId), productSlug: 'arlo-lounge-sofa', roomId: 'living-room', selectedColor: 'Beige', quantity: 2 },
        { productId: '', productSlug: 'deleted-item', roomId: 'bedroom', quantity: 1 },
      ],
    }

    const aiOk = await generatePersonalizedSummary(request, {
      llmFn: vi.fn().mockResolvedValue({
        ok: true,
        provider: 'openai',
        data: { reply: 'Warm minimal living space centered on the Arlo Lounge Sofa.' },
      }),
    })
    expect(aiOk.providerUsed).toBe('openai')
    expect(aiOk.verifiedEstimatedTotal).toBe(48999 * 2)
    expect(aiOk.unavailableItems).toHaveLength(1)

    const aiFailed = await generatePersonalizedSummary(request, {
      llmFn: vi.fn().mockResolvedValue({ ok: false, reason: 'timeout' }),
    })
    expect(aiFailed.providerUsed).toBe('template-summary')
    expect(aiFailed.degraded).toBe(true)
    expect(aiFailed.summaryText).toContain('Arlo Lounge Sofa')
  })

  it('produces a valid PDF 1.4 summary buffer containing AUREVA branding, verified prices, and disclaimer', async () => {
    const sofaId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011')
    vi.spyOn(Product, 'find').mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue([
          {
            _id: sofaId,
            slug: 'arlo-lounge-sofa',
            name: 'Arlo Lounge Sofa',
            price: 48999,
            stock: 4,
            isActive: true,
            material: 'Fabric',
            availableColors: [{ name: 'Beige' }],
          },
        ]),
      }),
    })

    const buf = await generatePersonalizedSummaryPdfBuffer({
      homeType: 'villa',
      exploredRooms: ['living-room'],
      preferences: { interiorStyle: 'luxury-premium' },
      items: [{ productId: String(sofaId), productSlug: 'arlo-lounge-sofa', roomId: 'living-room', selectedColor: 'Beige', quantity: 1 }],
    })
    const text = buf.toString('utf8')
    expect(text.startsWith('%PDF-1.4')).toBe(true)
    expect(text).toContain('AUREVA')
    expect(text).toContain('Arlo Lounge Sofa')
    expect(text).toContain('Rs. 48,999')
    expect(text).toContain('NOT a confirmed order')
    expect(text).toContain('%%EOF')

    // Multi-page test with many items
    const manyPdf = generateDesignSummaryPdf({
      homeLabel: 'Luxury Villa',
      groups: [
        {
          roomId: 'living-room',
          label: 'Living Room',
          estimatedSubtotal: 200000,
          entries: Array.from({ length: 30 }, (_, i) => ({
            name: `Furniture Piece ${i + 1}`,
            quantity: 1,
            unitPrice: 5000,
            lineTotal: 5000,
            selectedColor: 'Beige',
            selectedMaterial: 'Oak',
          })),
        },
      ],
      estimatedTotal: 150000,
    })
    expect(manyPdf.toString('utf8')).toContain('CONTINUED')
  })

  it('registers consultation-summary and pdf endpoints behind rate limiter and keeps navbar/footer isolated', () => {
    const routesSrc = fs.readFileSync('D:/AUREVA/backend/src/routes/consultationRoutes.js', 'utf8')
    expect(routesSrc).toContain("'/consultation-summary'")
    expect(routesSrc).toContain("'/consultation-summary/pdf'")
    expect(routesSrc).toContain('consultationRateLimiter')

    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    expect(navSrc).not.toContain('/explore-home')
  })
})
