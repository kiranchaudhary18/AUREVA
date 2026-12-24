import mongoose from 'mongoose'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'
process.env.CLOUDINARY_CLOUD_NAME = 'aureva-test-cloud'
process.env.CLOUDINARY_API_KEY = 'test_key'
process.env.CLOUDINARY_API_SECRET = 'test_secret'

const { env } = await import('../src/config/env.js')
const { setCloudinaryClientForTesting } = await import('../src/config/cloudinary.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: RoomVisualization } = await import('../src/models/RoomVisualization.js')
const { openAIProvider, setOpenAIClientForTesting } = await import(
  '../src/services/ai/providers/openAIProvider.js'
)
const { isTrustedCloudinaryUrl } = await import(
  '../src/services/ai/utils/secureImageDownloader.js'
)
const { executeVisualizationGeneration } = await import(
  '../src/services/visualizationGenerationService.js'
)

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
])
const VALID_JPEG = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9,
])

describe('AUREVA Step 10 – OpenAI GPT Image Integration (Mocked SDK)', () => {
  let ownerId
  let otherUserId
  let prod1
  let prod2
  let mockViz
  let mockOpenAI
  let mockCloudinary
  let saveCallCount
  let failOnSaveCall

  beforeEach(() => {
    vi.restoreAllMocks()
    saveCallCount = 0
    failOnSaveCall = 0

    env.cloudinary.cloudName = 'aureva-test-cloud'
    env.ai.provider = 'openai'
    env.ai.openAIApiKey = 'sk-test-placeholder-never-used'
    env.ai.openAIImageModel = 'gpt-image-test'
    env.ai.openAIImageQuality = 'medium'
    env.ai.openAIOutputFormat = 'png'
    env.ai.openAIImageSize = 'auto'
    env.ai.maxReferenceImages = 15
    env.ai.maxGenerationsPerUserPerDay = 10

    ownerId = new mongoose.Types.ObjectId()
    otherUserId = new mongoose.Types.ObjectId()

    prod1 = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Arlo Lounge Sofa',
      slug: 'arlo-lounge-sofa',
      shortDescription: 'Low-slung bouclé lounge sofa',
      thumbnail:
        'https://res.cloudinary.com/aureva-test-cloud/image/upload/aureva/products/arlo.jpg',
      images: [],
      material: 'Bouclé & Oak',
      availableColors: [{ name: 'Sand Beige', hex: '#D6C6B2', image: '' }],
      variants: [],
      isActive: true,
    }
    prod2 = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Nordic Oak Coffee Table',
      slug: 'nordic-oak-coffee-table',
      shortDescription: 'Solid oak low coffee table',
      thumbnail:
        'https://res.cloudinary.com/aureva-test-cloud/image/upload/aureva/products/nordic.jpg',
      images: [],
      material: 'Solid Oak',
      availableColors: [],
      variants: [],
      isActive: true,
    }

    mockViz = {
      _id: new mongoose.Types.ObjectId(),
      user: ownerId,
      roomType: 'living-room',
      interiorStyle: 'Modern Minimal',
      colorPreference: 'Beige & Cream',
      placementInstructions: 'Keep daylight bright',
      originalImageUrl:
        'https://res.cloudinary.com/aureva-test-cloud/image/upload/aureva/room-visualizations/original/room1.jpg',
      originalImagePublicId: 'aureva/room-visualizations/original/room1',
      imageWidth: 1600,
      imageHeight: 1200,
      imageFormat: 'jpeg',
      imageSize: 200000,
      placementAreas: [
        {
          areaId: 'a1',
          areaName: 'Window Wall',
          furnitureType: 'Sofa',
          selectionType: 'rectangle',
          coordinates: { x: 10, y: 40, width: 55, height: 35 },
          placementInstructions: 'Centered under window',
        },
      ],
      selectedFurniture: [
        {
          product: prod1._id,
          selectedColor: 'Sand Beige',
          assignedPlacementAreaId: 'a1',
          quantity: 1,
        },
      ],
      generatedVersions: [],
      status: 'ready',
      lastError: null,
      activeGenerationStartedAt: null,
      async save() {
        saveCallCount += 1
        if (failOnSaveCall > 0 && saveCallCount === failOnSaveCall) {
          throw new Error('Simulated MongoDB save failure')
        }
        return this
      },
    }

    vi.spyOn(RoomVisualization, 'findOne').mockImplementation((filter) => {
      let found = null
      if (filter.$or) {
        found = null // No shared assets
      } else if (String(filter.user) === String(ownerId)) {
        found = mockViz
      }
      const p = Promise.resolve(found)
      p.select = async () => found
      return p
    })

    vi.spyOn(RoomVisualization, 'countDocuments').mockResolvedValue(0)
    vi.spyOn(RoomVisualization, 'aggregate').mockResolvedValue([{ total: 0 }])
    vi.spyOn(RoomVisualization, 'findOneAndUpdate').mockImplementation(
      async (filter, update) => {
        if (String(filter._id) !== String(mockViz._id)) return null
        if (String(filter.user) !== String(ownerId)) return null
        if (mockViz.status === 'queued' || mockViz.status === 'processing') {
          return null
        }
        saveCallCount += 1
        if (update?.$set) {
          Object.assign(mockViz, update.$set)
        }
        return mockViz
      },
    )

    vi.spyOn(Product, 'find').mockImplementation(() => ({
      select: async () => [prod1, prod2],
    }))

    // Mock trusted Cloudinary fetch
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => ({
      ok: true,
      status: 200,
      headers: {
        get: (name) => {
          if (name === 'content-type') return 'image/jpeg'
          if (name === 'content-length') return String(VALID_JPEG.length)
          return null
        },
      },
      arrayBuffer: async () => VALID_JPEG,
    }))

    mockOpenAI = {
      images: {
        edit: vi.fn().mockResolvedValue({
          data: [{ b64_json: VALID_PNG.toString('base64') }],
          usage: { input_tokens: 1200, output_tokens: 800, total_tokens: 2000 },
          _request_id: 'req_mock_123',
        }),
      },
    }
    setOpenAIClientForTesting(mockOpenAI)

    mockCloudinary = {
      uploader: {
        upload_stream: vi.fn((options, cb) => ({
          end(buffer) {
            const publicId = `${options.folder}/${options.public_id}`
            cb(null, {
              public_id: publicId,
              secure_url: `https://res.cloudinary.com/aureva-test-cloud/image/upload/${publicId}.png`,
              format: 'png',
              width: 1536,
              height: 1024,
              bytes: buffer.length,
            })
          },
        })),
        destroy: vi.fn().mockResolvedValue({ result: 'ok' }),
      },
    }
    setCloudinaryClientForTesting(mockCloudinary)
  })

  afterEach(() => {
    setOpenAIClientForTesting(null)
    setCloudinaryClientForTesting(null)
  })

  it('strictly allows only trusted Cloudinary URLs matching configured cloud name', () => {
    expect(
      isTrustedCloudinaryUrl(
        'https://res.cloudinary.com/aureva-test-cloud/image/upload/aureva/products/a.jpg',
      ),
    ).toBe(true)
    expect(isTrustedCloudinaryUrl('http://127.0.0.1:5000/internal')).toBe(false)
    expect(
      isTrustedCloudinaryUrl('https://res.cloudinary.com/other-cloud/image/upload/a.jpg'),
    ).toBe(false)
    expect(isTrustedCloudinaryUrl('https://evil.example.com/room.jpg')).toBe(false)
  })

  it('generates real image with 1 or multiple products, uploads to Cloudinary generated folder, saves version & preserves original image', async () => {
    mockViz.selectedFurniture.push({
      product: prod2._id,
      assignedPlacementAreaId: null,
      quantity: 1,
    })

    const res = await executeVisualizationGeneration({
      userId: ownerId,
      visualizationId: String(mockViz._id),
      serializeVisualization: (d) => d,
    })

    expect(res.available).toBe(true)
    expect(res.isMock).toBe(false)
    expect(res.status).toBe('completed')
    expect(res.usageMetadata).toEqual({
      inputTokens: 1200,
      outputTokens: 800,
      totalTokens: 2000,
    })
    expect(mockOpenAI.images.edit).toHaveBeenCalledTimes(1)
    const callArgs = mockOpenAI.images.edit.mock.calls[0][0]
    expect(callArgs.image).toHaveLength(3) // 1 original room + 2 product references
    expect(callArgs.size).toBe('1536x1024') // Auto landscape ratio
    expect(callArgs.prompt).toContain('Arlo Lounge Sofa')
    expect(callArgs.prompt).toContain('Nordic Oak Coffee Table')
    expect(callArgs.prompt).toContain('Window Wall')

    expect(mockViz.originalImagePublicId).toBe('aureva/room-visualizations/original/room1')
    expect(mockViz.generatedVersions).toHaveLength(1)
    expect(mockViz.generatedVersions[0].generatedImagePublicId).toMatch(
      /^aureva\/room-visualizations\/generated\/gen-ver-/,
    )
    expect(mockViz.status).toBe('completed')
  })

  it('blocks SSRF untrusted original URL, missing config, rate limits, timeouts, and invalid output', async () => {
    // Untrusted original room URL
    mockViz.originalImageUrl = 'https://evil.example.com/room.jpg'
    await expect(
      executeVisualizationGeneration({
        userId: ownerId,
        visualizationId: String(mockViz._id),
        serializeVisualization: (d) => d,
      }),
    ).rejects.toMatchObject({ statusCode: 400 })
    mockViz.originalImageUrl =
      'https://res.cloudinary.com/aureva-test-cloud/image/upload/aureva/room-visualizations/original/room1.jpg'

    // Cross-user violation
    await expect(
      executeVisualizationGeneration({
        userId: otherUserId,
        visualizationId: String(mockViz._id),
        serializeVisualization: (d) => d,
      }),
    ).rejects.toMatchObject({ statusCode: 404 })

    // Invalid model config
    env.ai.openAIImageModel = ''
    await expect(
      executeVisualizationGeneration({
        userId: ownerId,
        visualizationId: String(mockViz._id),
        serializeVisualization: (d) => d,
      }),
    ).rejects.toMatchObject({ statusCode: 500 })
    env.ai.openAIImageModel = 'gpt-image-test'

    // Missing API key when no override
    setOpenAIClientForTesting(null)
    env.ai.openAIApiKey = ''
    expect(openAIProvider.validateProviderConfiguration().valid).toBe(false)
    setOpenAIClientForTesting(mockOpenAI)

    // OpenAI rate limit (429)
    mockOpenAI.images.edit.mockRejectedValueOnce({ status: 429 })
    await expect(
      executeVisualizationGeneration({
        userId: ownerId,
        visualizationId: String(mockViz._id),
        serializeVisualization: (d) => d,
      }),
    ).rejects.toMatchObject({ statusCode: 429 })

    // OpenAI timeout (504)
    mockOpenAI.images.edit.mockRejectedValueOnce({ code: 'ETIMEDOUT' })
    await expect(
      executeVisualizationGeneration({
        userId: ownerId,
        visualizationId: String(mockViz._id),
        serializeVisualization: (d) => d,
      }),
    ).rejects.toMatchObject({ statusCode: 504 })

    // Invalid image bytes returned by provider
    mockOpenAI.images.edit.mockResolvedValueOnce({
      data: [{ b64_json: Buffer.from('not-an-image').toString('base64') }],
    })
    await expect(
      executeVisualizationGeneration({
        userId: ownerId,
        visualizationId: String(mockViz._id),
        serializeVisualization: (d) => d,
      }),
    ).rejects.toMatchObject({ statusCode: 502 })

    expect(mockViz.generatedVersions).toHaveLength(0)
    expect(mockViz.status).toBe('failed')
  })

  it('rolls back Cloudinary asset on DB save failure and preserves previous completed versions on failed regeneration', async () => {
    // 1st successful generation
    const ok = await executeVisualizationGeneration({
      userId: ownerId,
      visualizationId: String(mockViz._id),
      serializeVisualization: (d) => d,
    })
    expect(ok.status).toBe('completed')
    expect(mockViz.generatedVersions).toHaveLength(1)

    // 2nd generation succeeds at OpenAI + Cloudinary, then DB save fails -> orphan destroyed & version 1 preserved!
    saveCallCount = 0
    failOnSaveCall = 2 // 1st save = lock to processing, 2nd save = persist completed version
    await expect(
      executeVisualizationGeneration({
        userId: ownerId,
        visualizationId: String(mockViz._id),
        serializeVisualization: (d) => d,
      }),
    ).rejects.toThrow()

    expect(mockCloudinary.uploader.destroy).toHaveBeenCalledTimes(1)
    expect(mockViz.generatedVersions).toHaveLength(1)
    expect(mockViz.status).toBe('completed')
  })

  it('enforces max reference images limit without silently discarding selected furniture', async () => {
    env.ai.maxReferenceImages = 1
    const refs = [
      { productId: '1', buffer: VALID_JPEG, mimeType: 'image/jpeg' },
      { productId: '2', buffer: VALID_JPEG, mimeType: 'image/jpeg' },
    ]
    await expect(
      openAIProvider.generateRoomVisualization({
        originalImageBuffer: VALID_JPEG,
        originalImageMimeType: 'image/jpeg',
        referenceImageBuffers: refs,
        prompt: 'test',
      }),
    ).rejects.toMatchObject({ statusCode: 400 })
  })
})
