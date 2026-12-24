import mongoose from 'mongoose'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'
process.env.CLOUDINARY_CLOUD_NAME = 'aureva-audit-cloud'
process.env.CLOUDINARY_API_KEY = 'test_key'
process.env.CLOUDINARY_API_SECRET = 'test_secret'

const { default: app } = await import('../src/app.js')
const { env } = await import('../src/config/env.js')
const { setCloudinaryClientForTesting } = await import('../src/config/cloudinary.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: RoomVisualization } = await import('../src/models/RoomVisualization.js')
const { default: User } = await import('../src/models/User.js')
const { setOpenAIClientForTesting } = await import(
  '../src/services/ai/providers/openAIProvider.js'
)
const { executeVisualizationGeneration } = await import(
  '../src/services/visualizationGenerationService.js'
)
const { signAuthToken } = await import('../src/utils/generateToken.js')

const VALID_JPEG = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9,
])

describe('AUREVA Step 11 – AI Room Visualizer Security & Reliability Audit', () => {
  let owner
  let cookieOwner
  let vizDoc
  let prodDoc

  beforeEach(() => {
    vi.restoreAllMocks()
    env.cloudinary.cloudName = 'aureva-audit-cloud'
    env.ai.provider = 'openai'
    env.ai.openAIApiKey = 'sk-audit-placeholder'
    env.ai.openAIImageModel = 'gpt-image-audit'
    env.ai.maxGenerationsPerUserPerDay = 10

    owner = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Audit',
      lastName: 'User',
      email: 'audit@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    cookieOwner = [
      `${env.cookieName}=${signAuthToken({ userId: owner._id, role: 'customer', tokenVersion: 0 })}`,
    ]

    prodDoc = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Arlo Sofa',
      slug: 'arlo-sofa',
      thumbnail:
        'https://res.cloudinary.com/aureva-audit-cloud/image/upload/aureva/products/arlo.jpg',
      images: [],
      material: 'Bouclé',
      availableColors: [],
      variants: [],
      stock: 4,
      isActive: true,
    }

    vizDoc = {
      _id: new mongoose.Types.ObjectId(),
      user: owner._id,
      title: 'Audit Room',
      roomType: 'living-room',
      interiorStyle: 'Modern Minimal',
      colorPreference: 'Warm Cream',
      placementInstructions: 'Keep bright daylight',
      originalImageUrl:
        'https://res.cloudinary.com/aureva-audit-cloud/image/upload/aureva/room-visualizations/original/orig-1.jpg',
      originalImagePublicId: 'aureva/room-visualizations/original/orig-1',
      imageWidth: 1600,
      imageHeight: 1200,
      imageFormat: 'jpeg',
      imageSize: 120000,
      placementAreas: [],
      selectedFurniture: [{ product: prodDoc._id, quantity: 1 }],
      generatedVersions: [
        {
          versionId: 'ver-1',
          generatedImageUrl:
            'https://res.cloudinary.com/aureva-audit-cloud/image/upload/aureva/room-visualizations/generated/gen-1.png',
          generatedImagePublicId: 'aureva/room-visualizations/generated/gen-1',
          provider: 'openai',
          model: 'gpt-image-audit',
          status: 'completed',
          promptMetadata: {
            prompt: 'Long sensitive system prompt details for detail view only',
            interiorStyle: 'Modern Minimal',
            colorPreference: 'Warm Cream',
          },
          selectedProducts: [],
          isFavourite: false,
          createdAt: new Date(),
        },
      ],
      status: 'completed',
      activeGenerationStartedAt: null,
      lastError: null,
      async save() {
        return this
      },
      toObject() {
        const copy = { ...this }
        delete copy.save
        delete copy.toObject
        return copy
      },
    }

    vi.spyOn(User, 'findById').mockImplementation(() => ({
      select: async () => owner,
    }))
    vi.spyOn(Product, 'find').mockImplementation(() => ({
      select: async () => [prodDoc],
    }))
    vi.spyOn(RoomVisualization, 'findOne').mockImplementation((filter) => {
      const match =
        String(filter._id) === String(vizDoc._id) &&
        String(filter.user) === String(owner._id)
          ? vizDoc
          : null
      const p = Promise.resolve(match)
      p.populate = async () => match
      p.select = async () => match
      return p
    })
  })

  afterEach(() => {
    setOpenAIClientForTesting(null)
    setCloudinaryClientForTesting(null)
  })

  it('rejects untrusted URLs, plain http URLs, and forged publicIds on PATCH /:id/room-image', async () => {
    const httpRes = await request(app)
      .patch(`/api/visualizations/${vizDoc._id}/room-image`)
      .set('Cookie', cookieOwner)
      .send({
        originalImageUrl: 'http://res.cloudinary.com/aureva-audit-cloud/image/upload/aureva/room-visualizations/original/x.jpg',
      })
    expect(httpRes.status).toBe(400)

    const ssrfRes = await request(app)
      .patch(`/api/visualizations/${vizDoc._id}/room-image`)
      .set('Cookie', cookieOwner)
      .send({
        originalImageUrl: 'https://169.254.169.254/latest/meta-data',
      })
    expect(ssrfRes.status).toBe(400)

    const wrongCloudRes = await request(app)
      .patch(`/api/visualizations/${vizDoc._id}/room-image`)
      .set('Cookie', cookieOwner)
      .send({
        originalImageUrl: 'https://res.cloudinary.com/attacker-cloud/image/upload/room.jpg',
      })
    expect(wrongCloudRes.status).toBe(400)

    const forgedGenId = await request(app)
      .patch(`/api/visualizations/${vizDoc._id}/room-image`)
      .set('Cookie', cookieOwner)
      .send({
        originalImageUrl:
          'https://res.cloudinary.com/aureva-audit-cloud/image/upload/aureva/room-visualizations/original/orig-1.jpg',
        originalImagePublicId: 'aureva/room-visualizations/generated/gen-1',
      })
    expect(forgedGenId.status).toBe(400)

    const forgedProductId = await request(app)
      .patch(`/api/visualizations/${vizDoc._id}/room-image`)
      .set('Cookie', cookieOwner)
      .send({
        originalImageUrl:
          'https://res.cloudinary.com/aureva-audit-cloud/image/upload/aureva/room-visualizations/original/orig-1.jpg',
        originalImagePublicId: 'aureva/products/arlo',
      })
    expect(forgedProductId.status).toBe(400)
  })

  it('blocks room image upload/replace/remove while generation is actively processing (409)', async () => {
    vizDoc.status = 'processing'

    const uploadRes = await request(app)
      .post(`/api/visualizations/${vizDoc._id}/upload-room-image`)
      .set('Cookie', cookieOwner)
      .attach('image', VALID_JPEG, { filename: 'room.jpg', contentType: 'image/jpeg' })
    expect(uploadRes.status).toBe(409)

    const removeRes = await request(app)
      .delete(`/api/visualizations/${vizDoc._id}/room-image`)
      .set('Cookie', cookieOwner)
    expect(removeRes.status).toBe(409)

    const metaRes = await request(app)
      .patch(`/api/visualizations/${vizDoc._id}/room-image`)
      .set('Cookie', cookieOwner)
      .send({
        originalImageUrl:
          'https://res.cloudinary.com/aureva-audit-cloud/image/upload/aureva/room-visualizations/original/orig-2.jpg',
      })
    expect(metaRes.status).toBe(409)
  })

  it('enforces daily generation cap across actual generated versions via aggregation', async () => {
    env.ai.maxGenerationsPerUserPerDay = 10
    vi.spyOn(RoomVisualization, 'aggregate').mockResolvedValue([{ total: 10 }])

    const mockOpenAI = { images: { edit: vi.fn() } }
    setOpenAIClientForTesting(mockOpenAI)

    await expect(
      executeVisualizationGeneration({
        userId: owner._id,
        visualizationId: String(vizDoc._id),
        serializeVisualization: (d) => d,
      }),
    ).rejects.toMatchObject({ statusCode: 429 })

    expect(mockOpenAI.images.edit).not.toHaveBeenCalled()
  })

  it('uses atomic findOneAndUpdate lock to reject duplicate concurrent generation requests (409)', async () => {
    vi.spyOn(RoomVisualization, 'aggregate').mockResolvedValue([{ total: 0 }])
    vi.spyOn(RoomVisualization, 'findOneAndUpdate').mockResolvedValue(null)

    const mockOpenAI = { images: { edit: vi.fn() } }
    setOpenAIClientForTesting(mockOpenAI)

    await expect(
      executeVisualizationGeneration({
        userId: owner._id,
        visualizationId: String(vizDoc._id),
        serializeVisualization: (d) => d,
      }),
    ).rejects.toMatchObject({ statusCode: 409 })

    expect(mockOpenAI.images.edit).not.toHaveBeenCalled()
  })

  it('returns compact metadata on GET /api/visualizations and full promptMetadata on GET /api/visualizations/:id', async () => {
    const chain = {
      populate: () => chain,
      sort: () => chain,
      skip: () => chain,
      limit: () => chain,
      then: (res, rej) => Promise.resolve([vizDoc]).then(res, rej),
    }
    vi.spyOn(RoomVisualization, 'find').mockReturnValue(chain)
    vi.spyOn(RoomVisualization, 'countDocuments').mockResolvedValue(1)

    const listRes = await request(app)
      .get('/api/visualizations?page=1&limit=6')
      .set('Cookie', cookieOwner)
    expect(listRes.status).toBe(200)
    expect(listRes.body.data.visualizations[0].placementInstructions).toBe('')
    expect(listRes.body.data.visualizations[0].generatedVersions[0].promptMetadata.prompt).toBeUndefined()
    expect(listRes.body.data.visualizations[0].versionCount).toBe(1)

    const detailRes = await request(app)
      .get(`/api/visualizations/${vizDoc._id}`)
      .set('Cookie', cookieOwner)
    expect(detailRes.status).toBe(200)
    expect(detailRes.body.data.visualization.placementInstructions).toBe('Keep bright daylight')
    expect(detailRes.body.data.visualization.generatedVersions[0].promptMetadata.prompt).toContain(
      'Long sensitive system prompt',
    )
  })
})
