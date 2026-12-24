import mongoose from 'mongoose'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'
process.env.AI_PROVIDER = 'mock'

const { default: app } = await import('../src/app.js')
const { env } = await import('../src/config/env.js')
const { setCloudinaryClientForTesting } = await import('../src/config/cloudinary.js')
const { default: Category } = await import('../src/models/Category.js')
const { default: Collection } = await import('../src/models/Collection.js')
const { default: Homepage } = await import('../src/models/Homepage.js')
const { default: Offer } = await import('../src/models/Offer.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: Review } = await import('../src/models/Review.js')
const { default: RoomVisualization } = await import('../src/models/RoomVisualization.js')
const { default: User } = await import('../src/models/User.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')

function makeSaveable(doc, store) {
  doc.save = async function saveDoc() {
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

function matchesFilter(doc, filter = {}) {
  for (const [key, cond] of Object.entries(filter)) {
    if (key === '$or') {
      if (!cond.some((clause) => matchesFilter(doc, clause))) return false
      continue
    }
    if (key.includes('.')) {
      const [parent, child] = key.split('.')
      const arr = doc[parent]
      if (Array.isArray(arr)) {
        if (!arr.some((el) => el && String(el[child]) === String(cond))) return false
        continue
      }
      if (!arr || String(arr[child]) !== String(cond)) return false
      continue
    }
    if (cond && typeof cond === 'object' && '$ne' in cond) {
      if (String(doc[key]) === String(cond.$ne)) return false
      continue
    }
    if (cond && typeof cond === 'object' && '$regex' in cond) {
      const re = new RegExp(cond.$regex, cond.$options || '')
      if (!re.test(String(doc[key] || ''))) return false
      continue
    }
    if (cond && typeof cond === 'object' && '$in' in cond) {
      const set = cond.$in.map(String)
      if (!set.includes(String(doc[key]))) return false
      continue
    }
    if (String(doc[key]) !== String(cond)) return false
  }
  return true
}

describe('AUREVA Step 6 – AI Room Visualization APIs', () => {
  let users
  let products
  let visualizations
  let userA
  let userB
  let cookieA
  let cookieB
  let activeSofa
  let inactiveChair
  let variantIdA
  let mockCloudinary

  beforeEach(() => {
    vi.restoreAllMocks()
    env.ai.provider = 'mock'
    env.cloudinary.cloudName = 'demo'

    users = []
    products = []
    visualizations = []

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
    users.push(userA, userB)

    cookieA = [
      `${env.cookieName}=${signAuthToken({ userId: userA._id, role: userA.role, tokenVersion: userA.tokenVersion })}`,
    ]
    cookieB = [
      `${env.cookieName}=${signAuthToken({ userId: userB._id, role: userB.role, tokenVersion: userB.tokenVersion })}`,
    ]

    variantIdA = new mongoose.Types.ObjectId()
    activeSofa = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Arlo Lounge Sofa',
      slug: 'arlo-lounge-sofa',
      sku: 'ARLO-01',
      price: 68999,
      stock: 5,
      thumbnail: 'https://res.cloudinary.com/demo/image/upload/aureva/products/arlo.jpg',
      images: ['https://res.cloudinary.com/demo/image/upload/aureva/products/arlo.jpg'],
      material: 'Bouclé & Solid Oak',
      availableColors: [{ name: 'Sand Beige', hex: '#D6C6B2' }, { name: 'Warm Walnut', hex: '#684B38' }],
      variants: [{ _id: variantIdA, color: 'Sand Beige', material: 'Bouclé & Solid Oak', stock: 5 }],
      isActive: true,
    }
    inactiveChair = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Retired Accent Chair',
      slug: 'retired-accent-chair',
      sku: 'RET-01',
      price: 22999,
      stock: 0,
      thumbnail: '',
      images: [],
      material: 'Ash Wood',
      availableColors: [],
      variants: [],
      isActive: false,
    }
    products.push(activeSofa, inactiveChair)

    mockCloudinary = {
      uploader: {
        destroy: vi.fn().mockResolvedValue({ result: 'ok' }),
      },
    }
    setCloudinaryClientForTesting(mockCloudinary)

    // User lookup mock for requireAuth
    vi.spyOn(User, 'findById').mockImplementation((id) => ({
      select: async () => users.find((u) => String(u._id) === String(id)) || null,
    }))
    vi.spyOn(User, 'findOne').mockImplementation(() => ({
      select: async () => null,
    }))

    // Product mocks
    vi.spyOn(Product, 'find').mockImplementation((filter) => ({
      select: async () => products.filter((p) => matchesFilter(p, filter)),
    }))
    vi.spyOn(Product, 'findOne').mockImplementation(() => ({
      select: async () => null,
    }))

    // Unused reference checks for deleteCloudinaryImage
    vi.spyOn(Category, 'findOne').mockImplementation(() => ({ select: async () => null }))
    vi.spyOn(Collection, 'findOne').mockImplementation(() => ({ select: async () => null }))
    vi.spyOn(Offer, 'findOne').mockImplementation(() => ({ select: async () => null }))
    vi.spyOn(Homepage, 'findOne').mockImplementation(() => ({ select: async () => null }))
    vi.spyOn(Review, 'findOne').mockImplementation(() => ({ select: async () => null }))

    // RoomVisualization mocks
    vi.spyOn(RoomVisualization, 'create').mockImplementation(async (payload) => {
      const created = makeSaveable(
        {
          _id: new mongoose.Types.ObjectId(),
          placementAreas: [],
          selectedFurniture: [],
          generatedVersions: [],
          originalImageUrl: '',
          originalImagePublicId: '',
          imageWidth: null,
          imageHeight: null,
          imageFormat: '',
          imageSize: null,
          status: 'draft',
          lastError: null,
          activeGenerationStartedAt: null,
          ...payload,
          createdAt: new Date(Date.now() + visualizations.length * 1000),
          updatedAt: new Date(),
        },
        visualizations,
      )
      visualizations.push(created)
      return created
    })

    const attachPopulate = (doc) => {
      if (!doc) return null
      const clone = { ...doc }
      clone.selectedFurniture = (doc.selectedFurniture || []).map((item) => ({
        ...item,
        product:
          products.find((p) => String(p._id) === String(item.product?._id || item.product)) ||
          null,
      }))
      return makeSaveable(clone, visualizations)
    }

    vi.spyOn(RoomVisualization, 'findOne').mockImplementation((filter) => {
      const found = visualizations.find((v) => matchesFilter(v, filter)) || null
      const obj = Promise.resolve(found)
      obj.populate = async () => attachPopulate(found)
      obj.select = async () => found
      return obj
    })

    vi.spyOn(RoomVisualization, 'find').mockImplementation((filter) => {
      let skipN = 0
      let limitN = 50
      const chain = {
        populate() {
          return chain
        },
        sort() {
          return chain
        },
        skip(n) {
          skipN = n
          return chain
        },
        limit(n) {
          limitN = n
          return chain
        },
        then(resolve, reject) {
          const rows = visualizations
            .filter((v) => matchesFilter(v, filter))
            .slice(skipN, skipN + limitN)
            .map(attachPopulate)
          return Promise.resolve(rows).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(RoomVisualization, 'countDocuments').mockImplementation(
      async (filter) => visualizations.filter((v) => matchesFilter(v, filter)).length,
    )

    vi.spyOn(RoomVisualization, 'deleteOne').mockImplementation(async (filter) => {
      const idx = visualizations.findIndex((v) => matchesFilter(v, filter))
      if (idx >= 0) {
        visualizations.splice(idx, 1)
        return { deletedCount: 1 }
      }
      return { deletedCount: 0 }
    })
  })

  it('rejects unauthenticated requests across all visualization endpoints', async () => {
    const fakeId = String(new mongoose.Types.ObjectId())
    expect((await request(app).get('/api/visualizations')).status).toBe(401)
    expect((await request(app).post('/api/visualizations').send({ roomType: 'living-room' })).status).toBe(401)
    expect((await request(app).get(`/api/visualizations/${fakeId}`)).status).toBe(401)
    expect((await request(app).patch(`/api/visualizations/${fakeId}`).send({ title: 'X' })).status).toBe(401)
    expect((await request(app).delete(`/api/visualizations/${fakeId}`)).status).toBe(401)
  })

  it('allows authenticated user to create, list, filter, paginate, read, update, and delete only their own designs', async () => {
    const createA1 = await request(app)
      .post('/api/visualizations')
      .set('Cookie', cookieA)
      .send({
        title: 'Sunlit Living Room',
        roomType: 'living-room',
        interiorStyle: 'Modern Minimal',
        colorPreference: 'Beige & Cream',
        placementInstructions: 'Sofa near the window',
        user: String(userB._id), // Attempted user spoofing MUST be ignored
      })
    expect(createA1.status).toBe(201)
    const idA1 = createA1.body.data.visualization.id
    expect(visualizations[0].user).toEqual(userA._id)

    await request(app)
      .post('/api/visualizations')
      .set('Cookie', cookieA)
      .send({ title: 'Calm Bedroom', roomType: 'bedroom' })

    await request(app)
      .post('/api/visualizations')
      .set('Cookie', cookieB)
      .send({ title: 'User B Private Room', roomType: 'dining-room' })

    // User A sees ONLY User A designs
    const listA = await request(app)
      .get('/api/visualizations?page=1&limit=1&search=Living')
      .set('Cookie', cookieA)
    expect(listA.status).toBe(200)
    expect(listA.body.data.visualizations).toHaveLength(1)
    expect(listA.body.data.visualizations[0].title).toBe('Sunlit Living Room')
    expect(listA.body.data.pagination.totalDesigns).toBe(1)

    // User A reads own design
    const readOwn = await request(app)
      .get(`/api/visualizations/${idA1}`)
      .set('Cookie', cookieA)
    expect(readOwn.status).toBe(200)

    // Cross-user isolation: User B cannot read, update, or delete User A design
    expect(
      (await request(app).get(`/api/visualizations/${idA1}`).set('Cookie', cookieB)).status,
    ).toBe(404)
    expect(
      (await request(app).patch(`/api/visualizations/${idA1}`).set('Cookie', cookieB).send({ title: 'Hacked' })).status,
    ).toBe(404)
    expect(
      (await request(app).delete(`/api/visualizations/${idA1}`).set('Cookie', cookieB)).status,
    ).toBe(404)

    // User A updates own design
    const patched = await request(app)
      .patch(`/api/visualizations/${idA1}`)
      .set('Cookie', cookieA)
      .send({ title: 'Updated Living Sanctuary' })
    expect(patched.status).toBe(200)
    expect(patched.body.data.visualization.title).toBe('Updated Living Sanctuary')

    // User A deletes own design
    const deleted = await request(app)
      .delete(`/api/visualizations/${idA1}`)
      .set('Cookie', cookieA)
    expect(deleted.status).toBe(200)
    expect(deleted.body.data.deleted).toBe(true)
  })

  it('validates placement coordinates and rejects out-of-range or invalid polygons', async () => {
    const create = await request(app)
      .post('/api/visualizations')
      .set('Cookie', cookieA)
      .send({ title: 'Placement Test', roomType: 'living-room' })
    const id = create.body.data.visualization.id

    // Out of bounds rectangle rejected
    const badRect = await request(app)
      .patch(`/api/visualizations/${id}/placements`)
      .set('Cookie', cookieA)
      .send({
        placementAreas: [
          {
            areaId: 'area-1',
            areaName: 'Overflow',
            selectionType: 'rectangle',
            coordinates: { x: 80, y: 80, width: 40, height: 30 },
          },
        ],
      })
    expect(badRect.status).toBe(400)

    // Polygon with < 3 points rejected
    const badPoly = await request(app)
      .patch(`/api/visualizations/${id}/placements`)
      .set('Cookie', cookieA)
      .send({
        placementAreas: [
          {
            areaId: 'area-2',
            areaName: 'Too Small Poly',
            selectionType: 'polygon',
            coordinates: { points: [{ x: 10, y: 10 }, { x: 20, y: 20 }] },
          },
        ],
      })
    expect(badPoly.status).toBe(400)

    // Valid rectangle + polygon accepted
    const validRes = await request(app)
      .patch(`/api/visualizations/${id}/placements`)
      .set('Cookie', cookieA)
      .send({
        placementAreas: [
          {
            areaId: 'area-rect',
            areaName: 'Window Wall',
            furnitureType: 'Sofa',
            selectionType: 'rectangle',
            coordinates: { x: 10, y: 40, width: 50, height: 35 },
          },
          {
            areaId: 'area-poly',
            areaName: 'Corner Nook',
            furnitureType: 'Armchair',
            selectionType: 'polygon',
            coordinates: {
              points: [{ x: 5, y: 5 }, { x: 25, y: 5 }, { x: 15, y: 30 }],
            },
          },
        ],
      })
    expect(validRes.status).toBe(200)
    expect(validRes.body.data.visualization.placementAreas).toHaveLength(2)
  })

  it('validates furniture against real Product DB, rejects inactive/missing/invalid variant/duplicates, and handles deleted products gracefully', async () => {
    const create = await request(app)
      .post('/api/visualizations')
      .set('Cookie', cookieA)
      .send({ title: 'Furniture Check', roomType: 'living-room' })
    const id = create.body.data.visualization.id

    await request(app)
      .patch(`/api/visualizations/${id}/placements`)
      .set('Cookie', cookieA)
      .send({
        placementAreas: [
          {
            areaId: 'area-1',
            areaName: 'Main Wall',
            selectionType: 'rectangle',
            coordinates: { x: 10, y: 20, width: 40, height: 40 },
          },
        ],
      })

    // Nonexistent product rejected
    const missingProd = await request(app)
      .patch(`/api/visualizations/${id}/furniture`)
      .set('Cookie', cookieA)
      .send({
        selectedFurniture: [{ productId: String(new mongoose.Types.ObjectId()) }],
      })
    expect(missingProd.status).toBe(400)

    // Inactive product rejected
    const inactiveRes = await request(app)
      .patch(`/api/visualizations/${id}/furniture`)
      .set('Cookie', cookieA)
      .send({
        selectedFurniture: [{ productId: String(inactiveChair._id) }],
      })
    expect(inactiveRes.status).toBe(400)

    // Invalid variant rejected
    const badVariant = await request(app)
      .patch(`/api/visualizations/${id}/furniture`)
      .set('Cookie', cookieA)
      .send({
        selectedFurniture: [
          {
            productId: String(activeSofa._id),
            selectedVariantId: String(new mongoose.Types.ObjectId()),
          },
        ],
      })
    expect(badVariant.status).toBe(400)

    // Duplicate selection rejected
    const dupRes = await request(app)
      .patch(`/api/visualizations/${id}/furniture`)
      .set('Cookie', cookieA)
      .send({
        selectedFurniture: [
          {
            productId: String(activeSofa._id),
            selectedVariantId: String(variantIdA),
            selectedColor: 'Sand Beige',
          },
          {
            productId: String(activeSofa._id),
            selectedVariantId: String(variantIdA),
            selectedColor: 'sand beige',
          },
        ],
      })
    expect(dupRes.status).toBe(400)

    // Valid product selection saved (becomes ready once room image saved too)
    const okRes = await request(app)
      .patch(`/api/visualizations/${id}/furniture`)
      .set('Cookie', cookieA)
      .send({
        selectedFurniture: [
          {
            productId: String(activeSofa._id),
            selectedVariantId: String(variantIdA),
            selectedColor: 'Sand Beige',
            assignedPlacementAreaId: 'area-1',
            quantity: 1,
          },
        ],
      })
    expect(okRes.status).toBe(200)
    expect(okRes.body.data.visualization.selectedFurniture).toHaveLength(1)

    // Save room image metadata -> status moves to 'ready'
    const imgRes = await request(app)
      .patch(`/api/visualizations/${id}/room-image`)
      .set('Cookie', cookieA)
      .send({
        originalImageUrl: 'https://res.cloudinary.com/demo/image/upload/aureva/visualizations/room-1.jpg',
        originalImagePublicId: 'aureva/visualizations/room-1',
        imageWidth: 1600,
        imageHeight: 1200,
        imageFormat: 'jpeg',
        imageSize: 450000,
      })
    expect(imgRes.status).toBe(200)
    expect(imgRes.body.data.visualization.status).toBe('ready')

    // Mock generation returns honest unavailable notice — never marks completed
    const genRes = await request(app)
      .post(`/api/visualizations/${id}/generate`)
      .set('Cookie', cookieA)
    expect(genRes.status).toBe(200)
    expect(genRes.body.data.available).toBe(false)
    expect(genRes.body.data.isMock).toBe(true)
    expect(genRes.body.data.developmentMode).toBe(true)
    expect(genRes.body.data.status).toBe('provider_unavailable')
    expect(genRes.body.data.designStatus).toBe('ready')
    expect(genRes.body.data.visualization.generatedVersions).toHaveLength(0)

    // Simulate product deletion later -> reading existing design succeeds gracefully
    products.length = 0
    const gracefulRead = await request(app)
      .get(`/api/visualizations/${id}`)
      .set('Cookie', cookieA)
    expect(gracefulRead.status).toBe(200)
    expect(gracefulRead.body.data.visualization.selectedFurniture[0].product.isActive).toBe(false)
  })

  it('toggles favourite version and deletes version without deleting shared product images', async () => {
    const create = await request(app)
      .post('/api/visualizations')
      .set('Cookie', cookieA)
      .send({ title: 'Version Mgmt', roomType: 'bedroom' })
    const id = create.body.data.visualization.id
    const stored = visualizations.find((v) => String(v._id) === id)

    stored.generatedVersions.push(
      {
        versionId: 'ver-1',
        generatedImageUrl: 'https://res.cloudinary.com/demo/image/upload/aureva/products/shared-sofa.jpg',
        generatedImagePublicId: 'aureva/products/shared-sofa',
        provider: 'openai',
        model: 'gpt-image-1',
        status: 'completed',
        isFavourite: false,
        selectedProducts: [],
        createdAt: new Date(),
      },
      {
        versionId: 'ver-2',
        generatedImageUrl: 'https://res.cloudinary.com/demo/image/upload/aureva/visualizations/gen-2.jpg',
        generatedImagePublicId: 'aureva/visualizations/gen-2',
        provider: 'openai',
        model: 'gpt-image-1',
        status: 'completed',
        isFavourite: false,
        selectedProducts: [],
        createdAt: new Date(),
      },
    )
    stored.status = 'completed'

    // Favourite version toggle
    const fav = await request(app)
      .patch(`/api/visualizations/${id}/versions/ver-1/favourite`)
      .set('Cookie', cookieA)
      .send({ isFavourite: true })
    expect(fav.status).toBe(200)
    expect(fav.body.data.visualization.generatedVersions[0].isFavourite).toBe(true)

    // Delete version referencing a shared PRODUCT image -> MUST NOT invoke Cloudinary destroy
    const delShared = await request(app)
      .delete(`/api/visualizations/${id}/versions/ver-1`)
      .set('Cookie', cookieA)
    expect(delShared.status).toBe(200)
    expect(mockCloudinary.uploader.destroy).not.toHaveBeenCalled()

    // Delete version referencing visualization-only asset -> cleans up safely
    const delOwned = await request(app)
      .delete(`/api/visualizations/${id}/versions/ver-2`)
      .set('Cookie', cookieA)
    expect(delOwned.status).toBe(200)
    expect(mockCloudinary.uploader.destroy).toHaveBeenCalledWith(
      'aureva/visualizations/gen-2',
      expect.objectContaining({ resource_type: 'image' }),
    )
  })
})
