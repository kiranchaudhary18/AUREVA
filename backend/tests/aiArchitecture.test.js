import mongoose from 'mongoose'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'
process.env.AI_PROVIDER = 'mock'

const { env } = await import('../src/config/env.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: RoomVisualization } = await import('../src/models/RoomVisualization.js')
const { assertImplementsAIProvider } = await import('../src/services/ai/aiProvider.interface.js')
const { resolveAIProvider } = await import('../src/services/ai/aiProviderFactory.js')
const { buildPlacementMasks } = await import('../src/services/ai/builders/placementMaskBuilder.js')
const { buildFurnitureReferences } = await import('../src/services/ai/builders/referenceImageBuilder.js')
const { buildVisualizationPrompt } = await import('../src/services/ai/builders/visualizationPromptBuilder.js')
const { normalizeAIError } = await import('../src/services/ai/utils/aiErrorHandler.js')
const { validateGeneratedOutput, validateOriginalRoomImage } = await import(
  '../src/services/ai/utils/imageValidation.js'
)
const { executeVisualizationGeneration } = await import('../src/services/visualizationGenerationService.js')

describe('AUREVA Step 8 – AI Provider Architecture & Builders', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    env.ai.provider = 'mock'
    env.ai.openAIApiKey = ''
    env.ai.openAIImageModel = ''
  })

  it('resolves mock provider by default and validates interface compliance', () => {
    const provider = resolveAIProvider()
    expect(provider.name).toBe('mock')
    expect(() => assertImplementsAIProvider(provider)).not.toThrow()
    expect(provider.getProviderCapabilities().isMock).toBe(true)
  })

  it('rejects unsupported providers and unconfigured OpenAI provider clearly', () => {
    expect(() => resolveAIProvider('unknown-ai')).toThrow(/Unsupported AI provider/)
    expect(() => resolveAIProvider('openai')).toThrow(/not properly configured/)

    env.ai.openAIApiKey = 'test_placeholder_key'
    env.ai.openAIImageModel = 'gpt-image-1'
    const openai = resolveAIProvider('openai')
    expect(openai.name).toBe('openai')
    expect(openai.getProviderCapabilities().supportsImageEdit).toBe(true)
    expect(openai.getProviderCapabilities().supportsMasks).toBe(true)
  })

  it('rejects invalid provider interface implementations', () => {
    expect(() => assertImplementsAIProvider({ name: 'broken' })).toThrow(
      /missing required method/,
    )
  })

  it('builds structured dynamic prompts without exposing PII or prices', () => {
    const built = buildVisualizationPrompt({
      roomType: 'living-room',
      interiorStyle: 'Modern Minimal',
      colorPreference: 'Beige & Cream',
      placementInstructions: 'Keep the window bright and clear.',
      placementAreas: [
        {
          areaId: 'area-1',
          areaName: 'Window Wall',
          selectionType: 'rectangle',
          placementInstructions: 'Aligned straight',
        },
      ],
      furnitureReferences: [
        {
          name: 'Arlo Lounge Sofa',
          selectedColor: 'Sand Beige',
          selectedMaterial: 'Bouclé',
          assignedPlacementAreaId: 'area-1',
          quantity: 1,
        },
      ],
    })

    expect(built.prompt).toContain('living room')
    expect(built.prompt).toContain('Arlo Lounge Sofa')
    expect(built.prompt).toContain('Window Wall')
    expect(built.prompt).toContain('Modern Minimal')
    expect(built.prompt).toContain('Preserve the existing room structure')
    expect(built.prompt).not.toMatch(/@example\.com|₹|\$\d/)
  })

  it('builds furniture references strictly from active MongoDB Product records', async () => {
    const activeId = new mongoose.Types.ObjectId()
    const inactiveId = new mongoose.Types.ObjectId()

    vi.spyOn(Product, 'find').mockImplementation(() => ({
      select: async () => [
        {
          _id: activeId,
          name: 'Nordic Oak Coffee Table',
          slug: 'nordic-oak-coffee-table',
          shortDescription: 'Warm solid oak coffee table',
          thumbnail: 'https://res.cloudinary.com/demo/image/upload/aureva/products/nordic.jpg',
          images: [],
          material: 'Solid Oak',
          availableColors: [{ name: 'Natural Oak', hex: '#A47C59', image: '' }],
          variants: [],
          isActive: true,
        },
        {
          _id: inactiveId,
          name: 'Discontinued Chair',
          slug: 'discontinued-chair',
          thumbnail: 'https://res.cloudinary.com/demo/image/upload/aureva/products/old.jpg',
          isActive: false,
        },
      ],
    }))

    const refs = await buildFurnitureReferences([
      { product: activeId, selectedColor: 'Natural Oak', assignedPlacementAreaId: 'a1', quantity: 1 },
    ])
    expect(refs).toHaveLength(1)
    expect(refs[0].referenceImageUrl).toMatch(/^https:\/\//)

    await expect(
      buildFurnitureReferences([{ product: inactiveId }]),
    ).rejects.toThrow(/inactive|unavailable/i)
  })

  it('validates rectangle and polygon placement coordinates and area references', () => {
    const result = buildPlacementMasks({
      imageWidth: 1000,
      imageHeight: 800,
      furnitureReferences: [{ productId: 'p1', name: 'Sofa', assignedPlacementAreaId: 'a1' }],
      placementAreas: [
        {
          areaId: 'a1',
          areaName: 'Main Wall',
          selectionType: 'rectangle',
          coordinates: { x: 10, y: 20, width: 50, height: 40 },
        },
        {
          areaId: 'a2',
          areaName: 'Corner',
          selectionType: 'polygon',
          coordinates: { points: [{ x: 0, y: 0 }, { x: 30, y: 0 }, { x: 15, y: 30 }] },
        },
      ],
    })
    expect(result.hasExplicitAreas).toBe(true)
    expect(result.maskSpecs[0].pixelGeometry).toEqual({
      x: 100,
      y: 160,
      width: 500,
      height: 320,
    })
    expect(result.maskSpecs[0].maskBuffer).toBeNull()

    // Invalid overflow coordinates rejected
    expect(() =>
      buildPlacementMasks({
        placementAreas: [
          {
            areaId: 'bad',
            areaName: 'Overflow',
            selectionType: 'rectangle',
            coordinates: { x: 70, y: 10, width: 50, height: 20 },
          },
        ],
      }),
    ).toThrow(/invalid rectangle/i)

    // Unknown assigned area rejected
    expect(() =>
      buildPlacementMasks({
        furnitureReferences: [{ productId: 'p1', name: 'Sofa', assignedPlacementAreaId: 'ghost' }],
        placementAreas: [
          {
            areaId: 'a1',
            areaName: 'Main',
            selectionType: 'rectangle',
            coordinates: { x: 10, y: 10, width: 20, height: 20 },
          },
        ],
      }),
    ).toThrow(/unknown placement area/i)
  })

  it('normalizes provider errors safely without leaking secrets', () => {
    expect(normalizeAIError({ code: 'ETIMEDOUT' }, { provider: 'openai' }).statusCode).toBe(504)
    expect(normalizeAIError({ status: 429 }, { provider: 'openai' }).statusCode).toBe(429)
    const authErr = normalizeAIError({ status: 401, message: 'sk-secret-value' }, { provider: 'openai' })
    expect(authErr.statusCode).toBe(500)
    expect(authErr.message).not.toContain('sk-secret-value')
  })

  it('validates room image metadata and provider output strictly', () => {
    expect(() => validateOriginalRoomImage({ originalImageUrl: '' })).toThrow(/upload a room photo/i)
    expect(() => validateOriginalRoomImage({ originalImageUrl: 'http://insecure.test/a.jpg' })).toThrow(/HTTPS/i)
    expect(() => validateGeneratedOutput({ available: true, generatedImageUrl: null })).toThrow(/invalid|without returning/i)
  })

  it('prevents duplicate concurrent generation and returns honest mock response without fake versions', async () => {
    const ownerId = new mongoose.Types.ObjectId()
    const otherUserId = new mongoose.Types.ObjectId()
    const prodId = new mongoose.Types.ObjectId()

    const mockViz = {
      _id: new mongoose.Types.ObjectId(),
      user: ownerId,
      roomType: 'living-room',
      interiorStyle: 'Modern Minimal',
      colorPreference: 'Beige & Cream',
      placementInstructions: 'Near window',
      originalImageUrl: 'https://res.cloudinary.com/demo/image/upload/aureva/room-visualizations/original/r1.jpg',
      imageWidth: 1600,
      imageHeight: 1200,
      imageFormat: 'jpeg',
      imageSize: 200000,
      placementAreas: [],
      selectedFurniture: [{ product: prodId, quantity: 1 }],
      generatedVersions: [],
      status: 'ready',
    }

    vi.spyOn(RoomVisualization, 'findOne').mockImplementation(async (filter) => {
      if (String(filter.user) !== String(ownerId)) return null
      return mockViz
    })
    vi.spyOn(Product, 'find').mockImplementation(() => ({
      select: async () => [
        {
          _id: prodId,
          name: 'Arlo Sofa',
          slug: 'arlo-sofa',
          thumbnail: 'https://res.cloudinary.com/demo/image/upload/aureva/products/arlo.jpg',
          images: [],
          isActive: true,
        },
      ],
    }))

    // Cross-user rejected with 404
    await expect(
      executeVisualizationGeneration({
        userId: otherUserId,
        visualizationId: String(mockViz._id),
        serializeVisualization: (d) => d,
      }),
    ).rejects.toMatchObject({ statusCode: 404 })

    // Mock mode returns honest unavailable result & keeps versions empty
    const mockRes = await executeVisualizationGeneration({
      userId: ownerId,
      visualizationId: String(mockViz._id),
      serializeVisualization: (d) => d,
    })
    expect(mockRes.available).toBe(false)
    expect(mockRes.isMock).toBe(true)
    expect(mockRes.status).toBe('provider_unavailable')
    expect(mockRes.designStatus).toBe('ready')
    expect(mockViz.generatedVersions).toHaveLength(0)

    // Duplicate concurrent request blocked with 409
    mockViz.status = 'processing'
    await expect(
      executeVisualizationGeneration({
        userId: ownerId,
        visualizationId: String(mockViz._id),
        serializeVisualization: (d) => d,
      }),
    ).rejects.toMatchObject({ statusCode: 409 })
  })
})
