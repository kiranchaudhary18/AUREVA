import mongoose from 'mongoose'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'
process.env.CLOUDINARY_CLOUD_NAME = 'aureva-test-cloud'
process.env.CLOUDINARY_API_KEY = 'test_only_api_key'
process.env.CLOUDINARY_API_SECRET = 'test_only_api_secret_do_not_expose'

const { default: app } = await import('../src/app.js')
const { env } = await import('../src/config/env.js')
const {
  isManagedAurevaPublicId,
  isRoomVisualizationPublicId,
  setCloudinaryClientForTesting,
} = await import('../src/config/cloudinary.js')
const { default: RoomVisualization } = await import('../src/models/RoomVisualization.js')
const { default: User } = await import('../src/models/User.js')
const { uploadGeneratedRoomImageBuffer } = await import('../src/services/roomImageService.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')

const VALID_JPEG = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9,
])
const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48,
])
const VALID_WEBP = Buffer.from([
  0x52, 0x49, 0x46, 0x46, 0x10, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50, 0x56, 0x50,
])
const SPOOFED_TXT = Buffer.from('not really an image file content')

function makeSaveable(doc, store, shouldFailSave = () => false) {
  doc.save = async function saveDoc() {
    if (shouldFailSave()) {
      throw new Error('Simulated DB write failure')
    }
    this.updatedAt = new Date()
    const idx = store.findIndex((item) => String(item._id) === String(this._id))
    if (idx >= 0) store[idx] = this
    return this
  }
  doc.toObject = function toObj() {
    const copy = { ...this }
    delete copy.save
    delete copy.toObject
    return copy
  }
  return doc
}

describe('AUREVA Step 7 – Cloudinary Room Image Upload Integration', () => {
  let users
  let visualizations
  let userA
  let userB
  let cookieA
  let cookieB
  let vizA
  let mockCloudinary
  let uploadSeq
  let failNextSave

  beforeEach(() => {
    vi.restoreAllMocks()
    uploadSeq = 1
    failNextSave = false

    userA = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Ananya',
      lastName: 'Mehta',
      email: 'ananya@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    userB = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Rohan',
      lastName: 'Kapoor',
      email: 'rohan@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    users = [userA, userB]
    cookieA = [
      `${env.cookieName}=${signAuthToken({ userId: userA._id, role: userA.role, tokenVersion: 0 })}`,
    ]
    cookieB = [
      `${env.cookieName}=${signAuthToken({ userId: userB._id, role: userB.role, tokenVersion: 0 })}`,
    ]

    visualizations = []
    vizA = makeSaveable(
      {
        _id: new mongoose.Types.ObjectId(),
        user: userA._id,
        title: 'Living Room Concept',
        roomType: 'living-room',
        originalImageUrl: '',
        originalImagePublicId: '',
        imageWidth: null,
        imageHeight: null,
        imageFormat: '',
        imageSize: null,
        placementAreas: [
          {
            areaId: 'area-1',
            areaName: 'Window',
            furnitureType: 'Sofa',
            selectionType: 'rectangle',
            coordinates: { x: 10, y: 20, width: 40, height: 35 },
          },
        ],
        selectedFurniture: [{ product: new mongoose.Types.ObjectId() }],
        generatedVersions: [
          {
            versionId: 'ver-keep',
            generatedImageUrl: 'https://res.cloudinary.com/aureva-test-cloud/image/upload/aureva/room-visualizations/generated/keep.png',
            generatedImagePublicId: 'aureva/room-visualizations/generated/keep',
            status: 'completed',
          },
        ],
        status: 'draft',
      },
      visualizations,
      () => failNextSave,
    )
    visualizations.push(vizA)

    vi.spyOn(User, 'findById').mockImplementation((id) => ({
      select: async () => users.find((u) => String(u._id) === String(id)) || null,
    }))

    vi.spyOn(RoomVisualization, 'findOne').mockImplementation((filter) => {
      const found =
        visualizations.find((v) => {
          if (filter._id && typeof filter._id === 'object' && '$ne' in filter._id) {
            if (String(v._id) === String(filter._id.$ne)) return false
          } else if (filter._id && String(v._id) !== String(filter._id)) {
            return false
          }
          if (filter.user && String(v.user) !== String(filter.user)) return false
          if (filter.$or) {
            return filter.$or.some((clause) => {
              if (clause.originalImagePublicId) {
                return v.originalImagePublicId === clause.originalImagePublicId
              }
              if (clause['generatedVersions.generatedImagePublicId']) {
                return v.generatedVersions?.some(
                  (gv) =>
                    gv.generatedImagePublicId ===
                    clause['generatedVersions.generatedImagePublicId'],
                )
              }
              return false
            })
          }
          return true
        }) || null

      const result = Promise.resolve(found)
      result.select = async () => found
      return result
    })

    mockCloudinary = {
      uploader: {
        upload_stream: vi.fn((options, cb) => ({
          end(buffer) {
            const idx = uploadSeq++
            const publicId = `${options.folder}/${options.public_id}`
            const width = idx === 1 ? 1600 : 1080
            const height = idx === 1 ? 1200 : 1920
            cb(null, {
              public_id: publicId,
              secure_url: `https://res.cloudinary.com/aureva-test-cloud/image/upload/v1700000${idx}/${publicId}.webp`,
              format: options.folder.includes('generated') ? 'png' : 'jpeg',
              width,
              height,
              bytes: buffer.length,
            })
          },
        })),
        destroy: vi.fn().mockResolvedValue({ result: 'ok' }),
      },
    }
    setCloudinaryClientForTesting(mockCloudinary)
  })

  it('validates 4-segment room visualization publicIds and rejects traversal/external IDs', () => {
    expect(isManagedAurevaPublicId('aureva/room-visualizations/original/orig-abc')).toBe(true)
    expect(isManagedAurevaPublicId('aureva/room-visualizations/generated/gen-v1')).toBe(true)
    expect(isRoomVisualizationPublicId('aureva/room-visualizations/original/orig-abc')).toBe(true)
    expect(isRoomVisualizationPublicId('aureva/products/sofa-123')).toBe(false)
    expect(isManagedAurevaPublicId('aureva/room-visualizations/../products/x')).toBe(false)
    expect(isManagedAurevaPublicId('external/room-visualizations/original/x')).toBe(false)
  })

  it('rejects unauthenticated uploads and cross-user uploads', async () => {
    const anon = await request(app)
      .post(`/api/visualizations/${vizA._id}/upload-room-image`)
      .attach('image', VALID_JPEG, { filename: 'room.jpg', contentType: 'image/jpeg' })
    expect(anon.status).toBe(401)

    const crossUser = await request(app)
      .post(`/api/visualizations/${vizA._id}/upload-room-image`)
      .set('Cookie', cookieB)
      .attach('image', VALID_JPEG, { filename: 'room.jpg', contentType: 'image/jpeg' })
    expect(crossUser.status).toBe(404)
    expect(mockCloudinary.uploader.upload_stream).not.toHaveBeenCalled()
  })

  it('uploads valid JPEG, PNG, and WebP room images into aureva/room-visualizations/original', async () => {
    for (const [buf, filename, contentType] of [
      [VALID_JPEG, 'room.jpg', 'image/jpeg'],
      [VALID_PNG, 'room.png', 'image/png'],
      [VALID_WEBP, 'room.webp', 'image/webp'],
    ]) {
      const res = await request(app)
        .post(`/api/visualizations/${vizA._id}/upload-room-image`)
        .set('Cookie', cookieA)
        .attach('image', buf, { filename, contentType })
      expect(res.status).toBe(200)
      expect(res.body.data.originalImage.publicId).toMatch(
        /^aureva\/room-visualizations\/original\/orig-/,
      )
      expect(res.body.data.originalImage.url).toMatch(/^https:\/\//)
    }
    expect(vizA.status).toBe('ready')
  })

  it('rejects invalid file types, spoofed magic bytes, and files over 5 MB', async () => {
    const badMime = await request(app)
      .post(`/api/visualizations/${vizA._id}/upload-room-image`)
      .set('Cookie', cookieA)
      .attach('image', Buffer.from('hello'), { filename: 'doc.pdf', contentType: 'application/pdf' })
    expect(badMime.status).toBe(400)

    const spoofed = await request(app)
      .post(`/api/visualizations/${vizA._id}/upload-room-image`)
      .set('Cookie', cookieA)
      .attach('image', SPOOFED_TXT, { filename: 'fake.jpg', contentType: 'image/jpeg' })
    expect(spoofed.status).toBe(400)

    const oversized = await request(app)
      .post(`/api/visualizations/${vizA._id}/upload-room-image`)
      .set('Cookie', cookieA)
      .attach('image', Buffer.concat([VALID_JPEG, Buffer.alloc(5 * 1024 * 1024 + 10)]), {
        filename: 'huge.jpg',
        contentType: 'image/jpeg',
      })
    expect(oversized.status).toBe(400)
  })

  it('replaces existing room image, warns on aspect ratio change, cleans up old asset, and rolls back on DB failure', async () => {
    const first = await request(app)
      .post(`/api/visualizations/${vizA._id}/upload-room-image`)
      .set('Cookie', cookieA)
      .attach('image', VALID_JPEG, { filename: 'room1.jpg', contentType: 'image/jpeg' })
    expect(first.status).toBe(200)
    const firstPublicId = first.body.data.originalImage.publicId

    // Replace with different aspect ratio (1080x1920 vs 1600x1200)
    const second = await request(app)
      .post(`/api/visualizations/${vizA._id}/upload-room-image`)
      .set('Cookie', cookieA)
      .attach('image', VALID_PNG, { filename: 'room2.png', contentType: 'image/png' })
    expect(second.status).toBe(200)
    expect(second.body.data.replaced).toBe(true)
    expect(second.body.data.aspectRatioChanged).toBe(true)
    expect(second.body.data.placementWarning).toBeTruthy()
    expect(mockCloudinary.uploader.destroy).toHaveBeenCalledWith(
      firstPublicId,
      expect.objectContaining({ resource_type: 'image' }),
    )

    // Roll back newly uploaded image if MongoDB save fails
    mockCloudinary.uploader.destroy.mockClear()
    const currentId = second.body.data.originalImage.publicId
    failNextSave = true
    const failed = await request(app)
      .post(`/api/visualizations/${vizA._id}/upload-room-image`)
      .set('Cookie', cookieA)
      .attach('image', VALID_WEBP, { filename: 'room3.webp', contentType: 'image/webp' })
    expect(failed.status).toBe(500)
    // Newly uploaded orphan cleaned up — NOT the previous saved image
    expect(mockCloudinary.uploader.destroy).toHaveBeenCalledTimes(1)
    expect(mockCloudinary.uploader.destroy).not.toHaveBeenCalledWith(currentId, expect.anything())
  })

  it('removes only the original room image and leaves generated versions intact', async () => {
    const up = await request(app)
      .post(`/api/visualizations/${vizA._id}/upload-room-image`)
      .set('Cookie', cookieA)
      .attach('image', VALID_JPEG, { filename: 'room.jpg', contentType: 'image/jpeg' })
    const origId = up.body.data.originalImage.publicId

    const del = await request(app)
      .delete(`/api/visualizations/${vizA._id}/room-image`)
      .set('Cookie', cookieA)
    expect(del.status).toBe(200)
    expect(del.body.data.removed).toBe(true)
    expect(del.body.data.storageDeleted).toBe(true)
    expect(vizA.originalImageUrl).toBe('')
    expect(vizA.originalImagePublicId).toBe('')
    expect(vizA.status).toBe('draft')
    expect(vizA.generatedVersions).toHaveLength(1)
    expect(mockCloudinary.uploader.destroy).toHaveBeenCalledWith(
      origId,
      expect.objectContaining({ resource_type: 'image' }),
    )
  })

  it('provides internal generated-image buffer upload into aureva/room-visualizations/generated', async () => {
    const res = await uploadGeneratedRoomImageBuffer(VALID_PNG, {
      mimeType: 'image/png',
      versionId: 'v2',
    })
    expect(res.generatedImagePublicId).toMatch(
      /^aureva\/room-visualizations\/generated\/gen-v2-/,
    )
    expect(res.generatedImageUrl).toMatch(/^https:\/\//)
  })
})
