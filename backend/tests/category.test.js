import mongoose from 'mongoose'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'

const { default: app } = await import('../src/app.js')
const { default: Category } = await import('../src/models/Category.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: User } = await import('../src/models/User.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')

function matchesFilter(doc, filter = {}) {
  for (const [key, condition] of Object.entries(filter)) {
    if (key === '$or') {
      if (!condition.some((branch) => matchesFilter(doc, branch))) return false
      continue
    }
    if (key === 'availableColors.name') {
      const names = (doc.availableColors || []).map((c) => c.name)
      const re = new RegExp(condition.$regex, condition.$options || '')
      if (!names.some((n) => re.test(n))) return false
      continue
    }
    const val = doc[key]
    if (
      condition &&
      typeof condition === 'object' &&
      !(condition instanceof mongoose.Types.ObjectId) &&
      !Array.isArray(condition)
    ) {
      if ('$regex' in condition) {
        const re = new RegExp(condition.$regex, condition.$options || '')
        const targets = Array.isArray(val) ? val : [String(val ?? '')]
        if (!targets.some((t) => re.test(String(t)))) return false
        continue
      }
      if ('$ne' in condition && String(val) === String(condition.$ne)) return false
      if ('$gte' in condition && !(val >= condition.$gte)) return false
      if ('$gt' in condition && !(val > condition.$gt)) return false
      if ('$lte' in condition && !(val <= condition.$lte)) return false
      if ('$in' in condition && !condition.$in.some((id) => String(id) === String(val))) {
        return false
      }
      continue
    }
    if (condition === null) {
      if (val !== null && val !== undefined) return false
      continue
    }
    if (String(val) !== String(condition)) return false
  }
  return true
}

function createSortComparator(sortObj = {}) {
  const entries = Object.entries(sortObj)
  return (a, b) => {
    for (const [field, dir] of entries) {
      const av = a[field] instanceof Date ? a[field].getTime() : a[field]
      const bv = b[field] instanceof Date ? b[field].getTime() : b[field]
      if (av === bv) continue
      return av > bv ? dir : -dir
    }
    return 0
  }
}

describe('AUREVA Category Management APIs', () => {
  let categories
  let products
  let livingId
  let sofasId
  let bedroomId
  let emptyCatId
  let inactiveCatId
  let customerUser
  let adminUser
  let customerCookie
  let adminCookie

  beforeEach(() => {
    vi.restoreAllMocks()

    livingId = new mongoose.Types.ObjectId()
    sofasId = new mongoose.Types.ObjectId()
    bedroomId = new mongoose.Types.ObjectId()
    emptyCatId = new mongoose.Types.ObjectId()
    inactiveCatId = new mongoose.Types.ObjectId()

    categories = [
      {
        _id: livingId,
        name: 'Living Room',
        slug: 'living-room',
        description: 'Sofas, coffee tables, and lounge seating.',
        image: '/img/cat-living.jpg',
        parentCategory: null,
        isActive: true,
        displayOrder: 1,
        createdAt: new Date('2026-09-01'),
        updatedAt: new Date('2026-09-01'),
      },
      {
        _id: sofasId,
        name: 'Sofas',
        slug: 'sofas',
        description: 'Curated upholstered sofas.',
        image: '/img/cat-sofas.jpg',
        parentCategory: livingId,
        isActive: true,
        displayOrder: 2,
        createdAt: new Date('2026-09-02'),
        updatedAt: new Date('2026-09-02'),
      },
      {
        _id: bedroomId,
        name: 'Bedroom',
        slug: 'bedroom',
        description: 'Beds, nightstands, and wardrobes.',
        image: '/img/cat-bedroom.jpg',
        parentCategory: null,
        isActive: true,
        displayOrder: 3,
        createdAt: new Date('2026-09-03'),
        updatedAt: new Date('2026-09-03'),
      },
      {
        _id: emptyCatId,
        name: 'Seasonal Preview',
        slug: 'seasonal-preview',
        description: 'No assigned products yet.',
        image: '',
        parentCategory: null,
        isActive: true,
        displayOrder: 4,
        createdAt: new Date('2026-09-04'),
        updatedAt: new Date('2026-09-04'),
      },
      {
        _id: inactiveCatId,
        name: 'Archived Collection',
        slug: 'archived-collection',
        description: 'Deactivated category.',
        image: '',
        parentCategory: null,
        isActive: false,
        displayOrder: 99,
        createdAt: new Date('2026-08-01'),
        updatedAt: new Date('2026-08-01'),
      },
    ]

    products = [
      {
        _id: new mongoose.Types.ObjectId(),
        name: 'Arlo Lounge Sofa',
        slug: 'arlo-lounge-sofa',
        description: 'Bouclé three-seater sofa',
        category: livingId,
        subcategory: sofasId,
        price: 48999,
        sku: 'LIV-ARLO-001',
        stock: 6,
        material: 'Fabric',
        availableColors: [{ name: 'Beige', hex: '#E4D5C2' }],
        averageRating: 4.9,
        reviewCount: 40,
        isFeatured: true,
        isNewArrival: false,
        isActive: true,
        tags: ['sofa'],
        createdAt: new Date('2026-10-01'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        name: 'Nordic Oak Coffee Table',
        slug: 'nordic-oak-coffee-table',
        description: 'Solid white oak table',
        category: livingId,
        subcategory: null,
        price: 12499,
        sku: 'LIV-NORD-002',
        stock: 10,
        material: 'Solid Wood',
        availableColors: [{ name: 'Natural Wood', hex: '#A47C59' }],
        averageRating: 4.7,
        reviewCount: 25,
        isFeatured: true,
        isNewArrival: true,
        isActive: true,
        tags: ['table'],
        createdAt: new Date('2026-11-01'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        name: 'Solace King Bed',
        slug: 'solace-king-bed',
        description: 'Solid walnut king bed',
        category: bedroomId,
        subcategory: null,
        price: 54999,
        sku: 'BED-SOLA-003',
        stock: 4,
        material: 'Solid Wood',
        availableColors: [{ name: 'Beige', hex: '#E4D5C2' }],
        averageRating: 4.8,
        reviewCount: 18,
        isFeatured: false,
        isNewArrival: true,
        isActive: true,
        tags: ['bed'],
        createdAt: new Date('2026-11-15'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        name: 'Inactive Draft Sofa',
        slug: 'inactive-draft-sofa',
        description: 'Should never show publicly',
        category: livingId,
        subcategory: sofasId,
        price: 29999,
        sku: 'LIV-OFF-999',
        stock: 3,
        material: 'Fabric',
        availableColors: [{ name: 'Grey', hex: '#918C84' }],
        averageRating: 4.0,
        reviewCount: 1,
        isFeatured: false,
        isNewArrival: false,
        isActive: false,
        tags: [],
        createdAt: new Date('2026-11-16'),
      },
    ]

    customerUser = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Meera',
      lastName: 'Nair',
      email: 'meera@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    adminUser = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Admin',
      lastName: 'Aureva',
      email: 'admin@example.com',
      role: 'admin',
      isActive: true,
      tokenVersion: 0,
    }
    customerCookie = `aureva_token=${signAuthToken({ userId: customerUser._id, role: 'customer', tokenVersion: 0 })}`
    adminCookie = `aureva_token=${signAuthToken({ userId: adminUser._id, role: 'admin', tokenVersion: 0 })}`

    const populateParent = (doc) => {
      if (!doc || !doc.parentCategory) return doc
      const parent = categories.find((c) => String(c._id) === String(doc.parentCategory))
      return parent ? { ...doc, parentCategory: parent } : doc
    }

    const populateProductCat = (doc) => {
      if (!doc) return doc
      const cat = categories.find((c) => String(c._id) === String(doc.category)) || doc.category
      const sub = categories.find((c) => String(c._id) === String(doc.subcategory)) || doc.subcategory
      return { ...doc, category: cat, subcategory: sub }
    }

    vi.spyOn(User, 'findById').mockImplementation((id) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const match =
          String(id) === String(customerUser._id)
            ? customerUser
            : String(id) === String(adminUser._id)
              ? adminUser
              : null
        return Promise.resolve(match).then(resolve, reject)
      },
    }))

    vi.spyOn(Category, 'find').mockImplementation((filter) => {
      const state = { populate: false, sort: null, skip: 0, limit: null }
      const chain = {
        populate() {
          state.populate = true
          return chain
        },
        sort(s) {
          state.sort = s
          return chain
        },
        skip(n) {
          state.skip = n
          return chain
        },
        limit(n) {
          state.limit = n
          return chain
        },
        then(resolve, reject) {
          let result = categories.filter((c) => matchesFilter(c, filter))
          if (state.sort) result = [...result].sort(createSortComparator(state.sort))
          if (state.skip) result = result.slice(state.skip)
          if (state.limit !== null) result = result.slice(0, state.limit)
          if (state.populate) result = result.map(populateParent)
          return Promise.resolve(result).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Category, 'countDocuments').mockImplementation(async (filter) => {
      return categories.filter((c) => matchesFilter(c, filter)).length
    })

    vi.spyOn(Category, 'findOne').mockImplementation((filter) => {
      const state = { populate: false }
      const chain = {
        populate() {
          state.populate = true
          return chain
        },
        select() {
          return chain
        },
        then(resolve, reject) {
          const found = categories.find((c) => matchesFilter(c, filter)) || null
          return Promise.resolve(
            found && state.populate ? populateParent(found) : found,
          ).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Category, 'findById').mockImplementation((id) => {
      const state = { populate: false }
      const chain = {
        populate() {
          state.populate = true
          return chain
        },
        select() {
          return chain
        },
        then(resolve, reject) {
          const found = categories.find((c) => String(c._id) === String(id)) || null
          return Promise.resolve(
            found && state.populate ? populateParent(found) : found,
          ).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Category, 'create').mockImplementation(async (payload) => {
      const created = {
        ...payload,
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      categories.push(created)
      return created
    })

    vi.spyOn(Category, 'findByIdAndUpdate').mockImplementation((id, updateObj) => {
      const chain = {
        populate() {
          return chain
        },
        then(resolve, reject) {
          const idx = categories.findIndex((c) => String(c._id) === String(id))
          if (idx === -1) return Promise.resolve(null).then(resolve, reject)
          categories[idx] = {
            ...categories[idx],
            ...(updateObj.$set || {}),
            updatedAt: new Date(),
          }
          return Promise.resolve(populateParent(categories[idx])).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Product, 'aggregate').mockImplementation(async (pipeline) => {
      const matchIds = pipeline[0].$match.$or[0].category.$in.map(String)
      const byCategory = {}
      const bySubcategory = {}
      for (const p of products) {
        if (!p.isActive) continue
        const ck = String(p.category)
        if (matchIds.includes(ck)) byCategory[ck] = (byCategory[ck] || 0) + 1
        const sk = p.subcategory ? String(p.subcategory) : null
        if (sk && matchIds.includes(sk)) {
          bySubcategory[sk] = (bySubcategory[sk] || 0) + 1
        }
      }
      return [
        {
          byCategory: Object.entries(byCategory).map(([_id, count]) => ({ _id, count })),
          bySubcategory: Object.entries(bySubcategory).map(([_id, count]) => ({ _id, count })),
        },
      ]
    })

    vi.spyOn(Product, 'countDocuments').mockImplementation(async (filter) => {
      return products.filter((p) => matchesFilter(p, filter)).length
    })

    vi.spyOn(Product, 'find').mockImplementation((filter) => {
      const state = { sort: null, skip: 0, limit: null, populate: false }
      const chain = {
        populate() {
          state.populate = true
          return chain
        },
        sort(s) {
          state.sort = s
          return chain
        },
        skip(n) {
          state.skip = n
          return chain
        },
        limit(n) {
          state.limit = n
          return chain
        },
        then(resolve, reject) {
          let result = products.filter((p) => matchesFilter(p, filter))
          if (state.sort) result = [...result].sort(createSortComparator(state.sort))
          if (state.skip) result = result.slice(state.skip)
          if (state.limit !== null) result = result.slice(0, state.limit)
          if (state.populate) result = result.map(populateProductCat)
          return Promise.resolve(result).then(resolve, reject)
        },
      }
      return chain
    })
  })

  it('lists active categories sorted by displayOrder with accurate aggregation product counts', async () => {
    const res = await request(app).get('/api/categories')
    expect(res.status).toBe(200)
    expect(res.body.data.categories.map((c) => c.slug)).toEqual([
      'living-room',
      'sofas',
      'bedroom',
      'seasonal-preview',
    ])
    const living = res.body.data.categories.find((c) => c.slug === 'living-room')
    const sofas = res.body.data.categories.find((c) => c.slug === 'sofas')
    expect(living.productCount).toBe(2) // Excludes inactive draft sofa
    expect(sofas.productCount).toBe(1)
  })

  it('supports search and parentCategory filtering (root and slug)', async () => {
    const search = await request(app).get('/api/categories?search=bed')
    expect(search.body.data.categories.map((c) => c.slug)).toEqual(['bedroom'])

    const roots = await request(app).get('/api/categories?parentCategory=root')
    expect(roots.body.data.categories.map((c) => c.slug)).toEqual([
      'living-room',
      'bedroom',
      'seasonal-preview',
    ])

    const children = await request(app).get('/api/categories?parentCategory=living-room')
    expect(children.body.data.categories.map((c) => c.slug)).toEqual(['sofas'])
  })

  it('returns single category by slug with populated parent and active subcategories', async () => {
    const living = await request(app).get('/api/categories/living-room')
    expect(living.status).toBe(200)
    expect(living.body.data.category.subcategories.map((s) => s.slug)).toEqual(['sofas'])
    expect(living.body.data.category.subcategories[0].productCount).toBe(1)

    const sofas = await request(app).get('/api/categories/sofas')
    expect(sofas.status).toBe(200)
    expect(sofas.body.data.category.parentCategory.slug).toBe('living-room')
  })

  it('returns 404 for invalid or inactive category slug and hides inactive category products', async () => {
    expect((await request(app).get('/api/categories/unknown')).status).toBe(404)
    expect((await request(app).get('/api/categories/archived-collection')).status).toBe(404)
    expect(
      (await request(app).get('/api/categories/archived-collection/products')).status,
    ).toBe(404)
  })

  it('lists category and subcategory products with pagination and combined filters (reusing Step 4)', async () => {
    const page1 = await request(app).get('/api/categories/living-room/products?page=1&limit=1')
    expect(page1.status).toBe(200)
    expect(page1.body.data.products).toHaveLength(1)
    expect(page1.body.data.pagination.totalProducts).toBe(2)
    expect(page1.body.data.pagination.hasNextPage).toBe(true)

    const filtered = await request(app).get(
      '/api/categories/living-room/products?minPrice=20000&color=beige&sort=price-high-to-low',
    )
    expect(filtered.status).toBe(200)
    expect(filtered.body.data.products.map((p) => p.slug)).toEqual(['arlo-lounge-sofa'])

    const subProducts = await request(app).get('/api/categories/sofas/products')
    expect(subProducts.status).toBe(200)
    expect(subProducts.body.data.products.map((p) => p.slug)).toEqual(['arlo-lounge-sofa'])
  })

  it('blocks customers from creating/updating/deleting categories', async () => {
    const payload = { name: 'Outdoor', slug: 'outdoor' }
    expect((await request(app).post('/api/categories').send(payload)).status).toBe(401)
    expect(
      (await request(app).post('/api/categories').set('Cookie', customerCookie).send(payload)).status,
    ).toBe(403)
    expect(
      (
        await request(app)
          .patch(`/api/categories/${emptyCatId}`)
          .set('Cookie', customerCookie)
          .send({ name: 'Renamed' })
      ).status,
    ).toBe(403)
    expect(
      (
        await request(app)
          .delete(`/api/categories/${emptyCatId}`)
          .set('Cookie', customerCookie)
      ).status,
    ).toBe(403)
  })

  it('allows admin to create, update, rejects duplicates and invalid parent', async () => {
    const created = await request(app)
      .post('/api/categories')
      .set('Cookie', adminCookie)
      .send({ name: 'Outdoor Living', slug: 'outdoor-living', displayOrder: 5 })
    expect(created.status).toBe(201)

    const dup = await request(app)
      .post('/api/categories')
      .set('Cookie', adminCookie)
      .send({ name: 'Duplicate', slug: 'living-room' })
    expect(dup.status).toBe(409)

    const badParent = await request(app)
      .post('/api/categories')
      .set('Cookie', adminCookie)
      .send({
        name: 'Orphan',
        slug: 'orphan',
        parentCategory: String(new mongoose.Types.ObjectId()),
      })
    expect(badParent.status).toBe(400)

    const updated = await request(app)
      .patch(`/api/categories/${created.body.data.category.id}`)
      .set('Cookie', adminCookie)
      .send({ name: 'Terrace & Outdoor' })
    expect(updated.status).toBe(200)
    expect(updated.body.data.category.name).toBe('Terrace & Outdoor')
  })

  it('prevents self-parenting and circular category hierarchy', async () => {
    const selfParent = await request(app)
      .patch(`/api/categories/${livingId}`)
      .set('Cookie', adminCookie)
      .send({ parentCategory: String(livingId) })
    expect(selfParent.status).toBe(400)

    // livingId -> sofasId already exists; setting livingId.parentCategory = sofasId creates a cycle!
    const cycle = await request(app)
      .patch(`/api/categories/${livingId}`)
      .set('Cookie', adminCookie)
      .send({ parentCategory: String(sofasId) })
    expect(cycle.status).toBe(400)
  })

  it('prevents unsafe deactivation when active products/subcategories depend on it, allows empty category soft-delete', async () => {
    const hasDependents = await request(app)
      .delete(`/api/categories/${livingId}`)
      .set('Cookie', adminCookie)
    expect(hasDependents.status).toBe(409)

    const safeDelete = await request(app)
      .delete(`/api/categories/${emptyCatId}`)
      .set('Cookie', adminCookie)
    expect(safeDelete.status).toBe(200)
    expect(safeDelete.body.data.category.isActive).toBe(false)
  })
})
