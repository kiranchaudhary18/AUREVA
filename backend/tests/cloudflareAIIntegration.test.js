import mongoose from 'mongoose'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'
process.env.CLOUDINARY_CLOUD_NAME = 'aureva-cf-cloud'
process.env.CLOUDINARY_API_KEY = 'test_key'
process.env.CLOUDINARY_API_SECRET = 'test_secret'

const { default: app } = await import('../src/app.js')
const { env } = await import('../src/config/env.js')
const { setCloudinaryClientForTesting } = await import('../src/config/cloudinary.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: RoomVisualization } = await import('../src/models/RoomVisualization.js')
const { resolveAIProvider } = await import('../src/services/ai/aiProviderFactory.js')
const { cloudflareAIProvider, setCloudflareFetchForTesting } = await import(
  '../src/services/ai/providers/cloudflareAIProvider.js'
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

describe('AUREVA – Cloudflare Workers AI FLUX.2 Integration (Mocked)', () => {
  let ownerId
  let prodWithImg
  let prodNoImg
  let vizDoc
  let mockCloudinary
  let cfFetchSpy
  let downloadedUrls

  beforeEach(() => {
    vi.restoreAllMocks()
    downloadedUrls = []

    env.cloudinary.cloudName = 'aureva-cf-cloud'
    env.ai.provider = 'cloudflare'
    env.ai.cloudflareAccountId = '0123456789abcdef0123456789abcdef'
    env.ai.cloudflareApiToken = 'cf_test_token_never_exposed'
    env.ai.cloudflareImageModel = '@cf/black-forest-labs/flux-2-dev'
    env.ai.cloudflareFluxSteps = 25
    env.ai.maxGenerationsPerUserPerDay = 10

    ownerId = new mongoose.Types.ObjectId()
    prodWithImg = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Arlo Lounge Sofa',
      slug: 'arlo-lounge-sofa',
      shortDescription: 'Low-slung bouclé lounge sofa',
      thumbnail:
        'https://res.cloudinary.com/aureva-cf-cloud/image/upload/aureva/products/arlo.jpg',
      images: [],
      material: 'Bouclé & Oak',
      availableColors: [],
      variants: [],
      isActive: true,
    }
    prodNoImg = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Siena Travertine Console',
      slug: 'siena-travertine-console',
      shortDescription: 'Minimalist honed travertine console table',
      thumbnail: '',
      images: [],
      material: 'Travertine',
      availableColors: [],
      variants: [],
      isActive: true,
    }

    vizDoc = {
      _id: new mongoose.Types.ObjectId(),
      user: ownerId,
      roomType: 'living-room',
      interiorStyle: 'Modern Minimal',
      colorPreference: 'Warm Cream',
      placementInstructions: 'Natural sunlight',
      originalImageUrl:
        'https://res.cloudinary.com/aureva-cf-cloud/image/upload/aureva/room-visualizations/original/room1.jpg',
      originalImagePublicId: 'aureva/room-visualizations/original/room1',
      imageWidth: 1600,
      imageHeight: 1200,
      imageFormat: 'jpeg',
      imageSize: 180000,
      placementAreas: [],
      selectedFurniture: [{ product: prodWithImg._id, quantity: 1 }],
      generatedVersions: [],
      status: 'ready',
      activeGenerationStartedAt: null,
      lastError: null,
      async save() {
        return this
      },
    }

    vi.spyOn(RoomVisualization, 'findOne').mockImplementation(() => {
      const p = Promise.resolve(vizDoc)
      p.select = async () => null
      return p
    })
    vi.spyOn(RoomVisualization, 'aggregate').mockResolvedValue([{ total: 0 }])
    vi.spyOn(RoomVisualization, 'findOneAndUpdate').mockImplementation(
      async (_filter, update) => {
        if (update?.$set) Object.assign(vizDoc, update.$set)
        return vizDoc
      },
    )
    vi.spyOn(Product, 'find').mockImplementation(() => ({
      select: async () => [prodWithImg, prodNoImg],
    }))

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      downloadedUrls.push(String(url))
      return {
        ok: true,
        status: 200,
        headers: {
          get: (n) => {
            if (n === 'content-type') return 'image/jpeg'
            if (n === 'content-length') return String(VALID_JPEG.length)
            return null
          },
        },
        arrayBuffer: async () => VALID_JPEG,
      }
    })

    cfFetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: {
        get: (n) => {
          if (n === 'content-type') return 'application/json'
          if (n === 'cf-ray') return 'ray-test-123'
          return null
        },
      },
      json: async () => ({
        success: true,
        result: { image: VALID_PNG.toString('base64') },
      }),
    })
    setCloudflareFetchForTesting(cfFetchSpy)

    mockCloudinary = {
      uploader: {
        upload_stream: vi.fn((options, cb) => ({
          end(buffer) {
            const publicId = `${options.folder}/${options.public_id}`
            cb(null, {
              public_id: publicId,
              secure_url: `https://res.cloudinary.com/aureva-cf-cloud/image/upload/${publicId}.png`,
              format: 'png',
              width: 1024,
              height: 768,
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
    setCloudflareFetchForTesting(null)
    setCloudinaryClientForTesting(null)
  })

  it('resolves cloudflare provider and rejects missing credentials', () => {
    const provider = resolveAIProvider('cloudflare')
    expect(provider.name).toBe('cloudflare')
    expect(provider.getProviderCapabilities().maxReferenceImages).toBe(3)

    env.ai.cloudflareApiToken = ''
    expect(() => resolveAIProvider('cloudflare')).toThrow(/not properly configured/i)
  })

  it('sends FLUX.2 multipart/form-data with resized Cloudinary inputs, saves version, and handles text-only catalog fallback', async () => {
    vizDoc.selectedFurniture.push({ product: prodNoImg._id, quantity: 1 })

    const res = await executeVisualizationGeneration({
      userId: ownerId,
      visualizationId: String(vizDoc._id),
      serializeVisualization: (d) => d,
    })

    expect(res.available).toBe(true)
    expect(res.provider).toBe('cloudflare')
    expect(res.status).toBe('completed')

    // Room + 1 product WITH image downloaded using Cloudinary w_512 resize transform
    expect(downloadedUrls).toHaveLength(2)
    expect(downloadedUrls[0]).toContain('/w_512,h_512,c_limit,q_auto,f_jpg/')
    expect(downloadedUrls[1]).toContain('/w_512,h_512,c_limit,q_auto,f_jpg/')

    expect(cfFetchSpy).toHaveBeenCalledTimes(1)
    const [url, init] = cfFetchSpy.mock.calls[0]
    expect(url).toContain('/ai/run/@cf/black-forest-labs/flux-2-dev')
    expect(init.body).toBeInstanceOf(FormData)
    expect(init.body.get('width')).toBe('1024')
    expect(init.body.get('height')).toBe('768')
    expect(init.body.get('steps')).toBe('25')
    expect(init.body.get('input_image_0')).toBeTruthy()
    expect(init.body.get('input_image_1')).toBeTruthy()
    expect(init.body.get('input_image_2')).toBeNull()
    expect(init.body.get('prompt')).toContain('Siena Travertine Console')

    expect(vizDoc.generatedVersions).toHaveLength(1)
    expect(vizDoc.generatedVersions[0].provider).toBe('cloudflare')
    expect(vizDoc.generatedVersions[0].generatedImagePublicId).toMatch(
      /^aureva\/room-visualizations\/generated\/gen-ver-/,
    )
  })

  it('omits steps parameter for distilled flux-2-klein models and handles raw binary PNG response', async () => {
    env.ai.cloudflareImageModel = '@cf/black-forest-labs/flux-2-klein-9b'
    cfFetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: () => 'image/png' },
      arrayBuffer: async () => VALID_PNG,
    })

    const out = await cloudflareAIProvider.generateRoomVisualization({
      originalImageBuffer: VALID_JPEG,
      originalImageMimeType: 'image/jpeg',
      referenceImageBuffers: [],
      originalImage: { width: 1024, height: 1024 },
      prompt: 'Place a minimalist oak desk.',
    })

    expect(out.available).toBe(true)
    expect(out.generatedImageMimeType).toBe('image/png')
    const [, init] = cfFetchSpy.mock.calls[0]
    expect(init.body.get('steps')).toBeNull()
  })

  it('rejects >3 reference images, rate limits (429), bad tokens (401), and invalid output bytes', async () => {
    await expect(
      cloudflareAIProvider.generateRoomVisualization({
        originalImageBuffer: VALID_JPEG,
        originalImageMimeType: 'image/jpeg',
        referenceImageBuffers: [1, 2, 3, 4].map(() => ({
          buffer: VALID_JPEG,
          mimeType: 'image/jpeg',
        })),
        prompt: 'test',
      }),
    ).rejects.toMatchObject({ statusCode: 400 })

    cfFetchSpy.mockResolvedValueOnce({
      ok: false,
      status: 429,
      headers: { get: () => 'application/json' },
      json: async () => ({ errors: [{ message: 'Rate limited' }] }),
    })
    await expect(
      cloudflareAIProvider.generateRoomVisualization({
        originalImageBuffer: VALID_JPEG,
        originalImageMimeType: 'image/jpeg',
        referenceImageBuffers: [],
        prompt: 'test',
      }),
    ).rejects.toMatchObject({ statusCode: 429 })

    cfFetchSpy.mockResolvedValueOnce({
      ok: false,
      status: 401,
      headers: { get: () => 'application/json' },
      json: async () => ({ errors: [{ message: 'Auth failed' }] }),
    })
    await expect(
      cloudflareAIProvider.generateRoomVisualization({
        originalImageBuffer: VALID_JPEG,
        originalImageMimeType: 'image/jpeg',
        referenceImageBuffers: [],
        prompt: 'test',
      }),
    ).rejects.toMatchObject({ statusCode: 500 })

    cfFetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({
        success: true,
        result: { image: Buffer.from('corrupt').toString('base64') },
      }),
    })
    await expect(
      cloudflareAIProvider.generateRoomVisualization({
        originalImageBuffer: VALID_JPEG,
        originalImageMimeType: 'image/jpeg',
        referenceImageBuffers: [],
        prompt: 'test',
      }),
    ).rejects.toMatchObject({ statusCode: 502 })
  })

  it('allows guests to call POST /api/visualizations/guest-preview without login while keeping saved designs protected', async () => {
    // Saved routes stay strictly 401 for guests
    const savedList = await request(app).get('/api/visualizations')
    expect(savedList.status).toBe(401)

    // Spoofed file rejected cleanly with 400
    const badFile = await request(app)
      .post('/api/visualizations/guest-preview')
      .attach('image', Buffer.from('fake'), { filename: 'room.jpg', contentType: 'image/jpeg' })
      .field('selectedFurniture', JSON.stringify([{ productId: String(prodNoImg._id), quantity: 1 }]))
    expect(badFile.status).toBe(400)

    // Valid guest preview succeeds with NO cookie and returns base64 data URL
    const okRes = await request(app)
      .post('/api/visualizations/guest-preview')
      .attach('image', VALID_JPEG, { filename: 'room.jpg', contentType: 'image/jpeg' })
      .field('roomType', 'living-room')
      .field('interiorStyle', 'Modern Minimal')
      .field('selectedFurniture', JSON.stringify([{ productId: String(prodNoImg._id), quantity: 1 }]))
      .field('placementAreas', JSON.stringify([]))

    expect(okRes.status).toBe(200)
    expect(okRes.body.data.available).toBe(true)
    expect(okRes.body.data.provider).toBe('cloudflare')
    expect(okRes.body.data.generatedImageUrl).toMatch(/^data:image\/png;base64,/)
  })
})
