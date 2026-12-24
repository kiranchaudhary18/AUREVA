import mongoose from 'mongoose'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'
process.env.CLOUDINARY_CLOUD_NAME = 'aureva-test-cloud'
process.env.CLOUDINARY_API_KEY = 'test_only_api_key'
process.env.CLOUDINARY_API_SECRET = 'test_only_api_secret_do_not_expose'

const { default: app } = await import('../src/app.js')
const {
  isCloudinaryConfigured,
  isManagedAurevaPublicId,
  resolveAllowedFolder,
  setCloudinaryClientForTesting,
} = await import('../src/config/cloudinary.js')
const { default: Category } = await import('../src/models/Category.js')
const { default: Collection } = await import('../src/models/Collection.js')
const { default: Homepage } = await import('../src/models/Homepage.js')
const { default: Offer } = await import('../src/models/Offer.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: Review } = await import('../src/models/Review.js')
const { default: RoomVisualization } = await import('../src/models/RoomVisualization.js')
const { default: User } = await import('../src/models/User.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')

// Minimal valid magic-byte buffers for JPEG, PNG, and WebP
const VALID_JPEG = Buffer.concat([
  Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
  Buffer.alloc(32, 0x11),
])
const VALID_PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.alloc(32, 0x22),
])
const VALID_WEBP = Buffer.concat([
  Buffer.from('RIFF'),
  Buffer.from([0x24, 0x00, 0x00, 0x00]),
  Buffer.from('WEBP'),
  Buffer.alloc(24, 0x33),
])
const FAKE_IMAGE = Buffer.from('not-actually-an-image-payload-just-text')

describe('AUREVA Step 15 – Cloudinary Image Upload Integration', () => {
  let adminUser
  let customerUser
  let cookieAdmin
  let cookieCustomer
  let mockCloudinary
  let uploadCounter

  beforeEach(() => {
    vi.restoreAllMocks()
    uploadCounter = 1

    adminUser = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Aureva',
      lastName: 'Admin',
      email: 'admin@aureva.test',
      role: 'admin',
      isActive: true,
      tokenVersion: 0,
    }
    customerUser = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Riya',
      lastName: 'Kapoor',
      email: 'riya@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }

    cookieAdmin = `aureva_token=${signAuthToken({ userId: adminUser._id, role: 'admin', tokenVersion: 0 })}`
    cookieCustomer = `aureva_token=${signAuthToken({ userId: customerUser._id, role: 'customer', tokenVersion: 0 })}`

    vi.spyOn(User, 'findById').mockImplementation((id) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const match =
          String(id) === String(adminUser._id)
            ? adminUser
            : String(id) === String(customerUser._id)
              ? customerUser
              : null
        return Promise.resolve(match).then(resolve, reject)
      },
    }))

    // Default: no DB references to any image being deleted
    for (const model of [Product, Category, Collection, Offer, Homepage, Review, RoomVisualization]) {
      vi.spyOn(model, 'findOne').mockImplementation(() => ({
        select() {
          return this
        },
        then(resolve, reject) {
          return Promise.resolve(null).then(resolve, reject)
        },
      }))
    }
    vi.spyOn(User, 'findOne').mockImplementation(() => ({
      select() {
        return this
      },
      then(resolve, reject) {
        return Promise.resolve(null).then(resolve, reject)
      },
    }))

    mockCloudinary = {
      uploader: {
        upload_stream: vi.fn((options, callback) => ({
          end(buffer) {
            const idx = uploadCounter++
            const publicId = `${options.folder}/${options.public_id}`
            callback(null, {
              public_id: publicId,
              secure_url: `https://res.cloudinary.com/aureva-test-cloud/image/upload/v170000000${idx}/${publicId}.webp`,
              format: 'webp',
              width: 1600,
              height: 1200,
              bytes: buffer.length,
            })
          },
        })),
        destroy: vi.fn(async () => ({ result: 'ok' })),
      },
    }
    setCloudinaryClientForTesting(mockCloudinary)
  })

  it('validates Cloudinary config helpers, folder mapping, and managed publicId rules', () => {
    expect(isCloudinaryConfigured()).toBe(true)
    expect(resolveAllowedFolder('products')).toEqual({
      key: 'products',
      path: 'aureva/products',
    })
    expect(() => resolveAllowedFolder('../../etc')).toThrow()
    expect(isManagedAurevaPublicId('aureva/products/abc123-def456')).toBe(true)
    expect(isManagedAurevaPublicId('external/folder/img1')).toBe(false)
    expect(isManagedAurevaPublicId('aureva/products/../users/img1')).toBe(false)
    expect(isManagedAurevaPublicId('aureva/unknown/img1')).toBe(false)
  })

  it('rejects unauthenticated and non-admin upload/delete attempts', async () => {
    expect((await request(app).post('/api/uploads/image')).status).toBe(401)
    expect(
      (
        await request(app)
          .post('/api/uploads/image')
          .set('Cookie', cookieCustomer)
          .field('folder', 'products')
          .attach('image', VALID_JPEG, { filename: 'sofa.jpg', contentType: 'image/jpeg' })
      ).status,
    ).toBe(403)
    expect(
      (
        await request(app)
          .delete('/api/uploads/image/aureva%2Fproducts%2Fabc123')
          .set('Cookie', cookieCustomer)
      ).status,
    ).toBe(403)
  })

  it('uploads valid JPEG, PNG, and WebP images and returns optimization URLs without exposing secret', async () => {
    const res = await request(app)
      .post('/api/uploads/image')
      .set('Cookie', cookieAdmin)
      .field('folder', 'products')
      .field('alt', 'Arlo Lounge Sofa front view')
      .attach('image', VALID_WEBP, { filename: 'arlo.webp', contentType: 'image/webp' })

    expect(res.status).toBe(201)
    const { image } = res.body.data
    expect(image.publicId).toMatch(/^aureva\/products\//)
    expect(image.secureUrl).toMatch(/^https:\/\/res\.cloudinary\.com\//)
    expect(image.optimizedUrl).toContain('/image/upload/f_auto,q_auto/')
    expect(image.thumbnailUrl).toContain('/image/upload/c_fill,w_480,h_480,f_auto,q_auto/')
    expect(image.responsiveUrls.mobile).toContain('w_640,c_limit,f_auto,q_auto')
    expect(image.width).toBe(1600)
    expect(image.height).toBe(1200)
    expect(image.alt).toBe('Arlo Lounge Sofa front view')
    expect(JSON.stringify(res.body)).not.toContain('test_only_api_secret_do_not_expose')
  })

  it('rejects unsupported MIME, spoofed magic bytes, oversized files, empty uploads, and invalid folders', async () => {
    // Unsupported MIME type
    const badMime = await request(app)
      .post('/api/uploads/image')
      .set('Cookie', cookieAdmin)
      .field('folder', 'products')
      .attach('image', Buffer.from('<svg></svg>'), {
        filename: 'icon.svg',
        contentType: 'image/svg+xml',
      })
    expect(badMime.status).toBe(400)

    // Spoofed extension/MIME with invalid magic bytes
    const spoofed = await request(app)
      .post('/api/uploads/image')
      .set('Cookie', cookieAdmin)
      .field('folder', 'products')
      .attach('image', FAKE_IMAGE, { filename: 'fake.jpg', contentType: 'image/jpeg' })
    expect(spoofed.status).toBe(400)

    // Oversized file (> 5 MB)
    const oversizedBuf = Buffer.concat([VALID_PNG, Buffer.alloc(5 * 1024 * 1024 + 64)])
    const oversized = await request(app)
      .post('/api/uploads/image')
      .set('Cookie', cookieAdmin)
      .field('folder', 'products')
      .attach('image', oversizedBuf, { filename: 'huge.png', contentType: 'image/png' })
    expect(oversized.status).toBe(400)

    // Empty upload (no file)
    const empty = await request(app)
      .post('/api/uploads/image')
      .set('Cookie', cookieAdmin)
      .field('folder', 'products')
    expect(empty.status).toBe(400)

    // Invalid folder
    const badFolder = await request(app)
      .post('/api/uploads/image')
      .set('Cookie', cookieAdmin)
      .field('folder', 'arbitrary/external')
      .attach('image', VALID_JPEG, { filename: 'sofa.jpg', contentType: 'image/jpeg' })
    expect(badFolder.status).toBe(400)
  })

  it('uploads multiple images and handles partial failures cleanly', async () => {
    const allOk = await request(app)
      .post('/api/uploads/images')
      .set('Cookie', cookieAdmin)
      .field('folder', 'collections')
      .attach('images', VALID_JPEG, { filename: 'c1.jpg', contentType: 'image/jpeg' })
      .attach('images', VALID_PNG, { filename: 'c2.png', contentType: 'image/png' })

    expect(allOk.status).toBe(201)
    expect(allOk.body.data.partialFailure).toBe(false)
    expect(allOk.body.data.summary).toEqual({ total: 2, succeeded: 2, failed: 0 })

    // Simulate second file failing in Cloudinary
    let callNum = 0
    mockCloudinary.uploader.upload_stream.mockImplementation((options, callback) => ({
      end(buffer) {
        callNum += 1
        if (callNum === 2) {
          return callback(new Error('Cloudinary timeout'), null)
        }
        const publicId = `${options.folder}/${options.public_id}`
        return callback(null, {
          public_id: publicId,
          secure_url: `https://res.cloudinary.com/aureva-test-cloud/image/upload/v1/${publicId}.jpg`,
          format: 'jpg',
          width: 1200,
          height: 800,
          bytes: buffer.length,
        })
      },
    }))

    const partial = await request(app)
      .post('/api/uploads/images')
      .set('Cookie', cookieAdmin)
      .field('folder', 'homepage')
      .attach('images', VALID_JPEG, { filename: 'ok.jpg', contentType: 'image/jpeg' })
      .attach('images', VALID_PNG, { filename: 'fail.png', contentType: 'image/png' })

    expect(partial.status).toBe(207)
    expect(partial.body.data.partialFailure).toBe(true)
    expect(partial.body.data.summary).toEqual({ total: 2, succeeded: 1, failed: 1 })
    expect(partial.body.data.failed[0].originalName).toBe('fail.png')
  })

  it('returns 502 on Cloudinary single-image upload failure', async () => {
    mockCloudinary.uploader.upload_stream.mockImplementation((_options, callback) => ({
      end() {
        callback(new Error('Gateway failure'), null)
      },
    }))

    const res = await request(app)
      .post('/api/uploads/image')
      .set('Cookie', cookieAdmin)
      .field('folder', 'offers')
      .attach('image', VALID_JPEG, { filename: 'banner.jpg', contentType: 'image/jpeg' })

    expect(res.status).toBe(502)
  })

  it('deletes unused managed images, rejects external IDs, handles missing assets, and blocks deletion of in-use images', async () => {
    // Reject external / unauthorized publicId
    const badId = await request(app)
      .delete('/api/uploads/image/otherapp%2Fsecrets%2Fpic1')
      .set('Cookie', cookieAdmin)
    expect(badId.status).toBe(400)

    // Delete unused image (URL-encoded)
    const ok = await request(app)
      .delete('/api/uploads/image/aureva%2Fproducts%2Fimg_123')
      .set('Cookie', cookieAdmin)
    expect(ok.status).toBe(200)
    expect(ok.body.data).toEqual({
      publicId: 'aureva/products/img_123',
      deleted: true,
    })

    // Delete using unencoded nested path style
    const okNested = await request(app)
      .delete('/api/uploads/image/aureva/categories/cat_456')
      .set('Cookie', cookieAdmin)
    expect(okNested.status).toBe(200)
    expect(okNested.body.data.publicId).toBe('aureva/categories/cat_456')

    // Missing image in Cloudinary -> 404
    mockCloudinary.uploader.destroy.mockResolvedValueOnce({ result: 'not found' })
    const missing = await request(app)
      .delete('/api/uploads/image/aureva%2Fproducts%2Fmissing_1')
      .set('Cookie', cookieAdmin)
    expect(missing.status).toBe(404)

    // Image still referenced by a Product -> 409 Conflict
    vi.spyOn(Product, 'findOne').mockImplementationOnce(() => ({
      select() {
        return this
      },
      then(resolve, reject) {
        return Promise.resolve({ _id: new mongoose.Types.ObjectId() }).then(
          resolve,
          reject,
        )
      },
    }))
    const inUse = await request(app)
      .delete('/api/uploads/image/aureva%2Fproducts%2Fin_use_1')
      .set('Cookie', cookieAdmin)
    expect(inUse.status).toBe(409)
    expect(inUse.body.message).toContain('product')
  })
})
