import mongoose from 'mongoose'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'

const { default: app } = await import('../src/app.js')
const { default: Category } = await import('../src/models/Category.js')
const { default: Collection } = await import('../src/models/Collection.js')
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

describe('AUREVA Collection Management APIs', () => {
  let categories
  let products
  let collections
  let livingCatId
  let bedroomCatId
  let sofaId
  let tableId
  let chairId
  let inactiveProdId
  let livingEditId
  let inactiveColId
  let customerCookie
  let adminCookie

  beforeEach(() => {
    vi.restoreAllMocks()

    livingCatId = new mongoose.Types.ObjectId()
    bedroomCatId = new mongoose.Types.ObjectId()
    sofaId = new mongoose.Types.ObjectId()
    tableId = new mongoose.Types.ObjectId()
    chairId = new mongoose.Types.ObjectId()
    inactiveProdId = new mongoose.Types.ObjectId()
    livingEditId = new mongoose.Types.ObjectId()
    inactiveColId = new mongoose.Types.ObjectId()

    categories = [
      { _id: livingCatId, name: 'Living Room', slug: 'living-room', isActive: true },
      { _id: bedroomCatId, name: 'Bedroom', slug: 'bedroom', isActive: true },
    ]

    products = [
      {
        _id: sofaId,
        name: 'Arlo Lounge Sofa',
        slug: 'arlo-lounge-sofa',
        description: 'Bouclé three-seater sofa',
        category: livingCatId,
        price: 48999,
        sku: 'LIV-ARLO-001',
        stock: 6,
        material: 'Fabric',
        availableColors: [{ name: 'Beige', hex: '#E4D5C2' }],
        averageRating: 4.9,
        reviewCount: 40,
        isActive: true,
        tags: ['sofa'],
        createdAt: new Date('2026-10-01'),
      },
      {
        _id: tableId,
        name: 'Nordic Oak Coffee Table',
        slug: 'nordic-oak-coffee-table',
        description: 'Solid oak coffee table',
        category: livingCatId,
        price: 12499,
        sku: 'LIV-NORD-002',
        stock: 10,
        material: 'Solid Wood',
        availableColors: [{ name: 'Natural Wood', hex: '#A47C59' }],
        averageRating: 4.7,
        reviewCount: 25,
        isActive: true,
        tags: ['table'],
        createdAt: new Date('2026-11-01'),
      },
      {
        _id: chairId,
        name: 'Haven Accent Chair',
        slug: 'haven-accent-chair',
        description: 'Low-slung sculpted accent chair',
        category: livingCatId,
        price: 18999,
        sku: 'LIV-HAVE-003',
        stock: 0,
        material: 'Solid Wood',
        availableColors: [{ name: 'Brown', hex: '#684B38' }],
        averageRating: 4.8,
        reviewCount: 18,
        isActive: true,
        tags: ['chair'],
        createdAt: new Date('2026-11-10'),
      },
      {
        _id: inactiveProdId,
        name: 'Hidden Draft Bench',
        slug: 'hidden-draft-bench',
        description: 'Inactive product',
        category: livingCatId,
        price: 9999,
        sku: 'LIV-HIDE-999',
        stock: 5,
        material: 'Wood',
        availableColors: [],
        averageRating: 4,
        reviewCount: 1,
        isActive: false,
        tags: [],
        createdAt: new Date('2026-11-12'),
      },
    ]

    collections = [
      {
        _id: livingEditId,
        name: 'The Living Edit',
        slug: 'living-edit',
        subtitle: 'Where Comfort Meets Character.',
        description: 'Timeless pieces for living spaces.',
        bannerImage: '/img/hero.jpg',
        thumbnail: '/img/cat-living.jpg',
        // Deliberately non-price/non-date order to verify curated order preservation!
        products: [chairId, sofaId, tableId, inactiveProdId],
        category: livingCatId,
        isFeatured: true,
        isActive: true,
        displayOrder: 1,
        createdAt: new Date('2026-09-01'),
        updatedAt: new Date('2026-09-01'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        name: 'Bedroom Retreat',
        slug: 'bedroom-retreat',
        subtitle: 'Quiet Architecture for Rest.',
        description: 'Peaceful bedroom sanctuary.',
        bannerImage: '/img/cat-bedroom.jpg',
        thumbnail: '/img/insp-bedroom.jpg',
        products: [],
        category: bedroomCatId,
        isFeatured: false,
        isActive: true,
        displayOrder: 2,
        createdAt: new Date('2026-09-10'),
        updatedAt: new Date('2026-09-10'),
      },
      {
        _id: inactiveColId,
        name: 'Archived Edit',
        slug: 'archived-edit',
        subtitle: '',
        description: 'Inactive collection',
        products: [sofaId],
        category: livingCatId,
        isFeatured: true,
        isActive: false,
        displayOrder: 99,
        createdAt: new Date('2026-08-01'),
        updatedAt: new Date('2026-08-01'),
      },
    ]

    const customerUser = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Dev',
      lastName: 'Kapoor',
      email: 'dev@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    const adminUser = {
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

    const populateCat = (doc) => {
      if (!doc) return null
      const cat = categories.find((c) => String(c._id) === String(doc.category)) || doc.category
      return { ...doc, category: cat }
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

    vi.spyOn(Category, 'findOne').mockImplementation((filter) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const found = categories.find((c) => matchesFilter(c, filter)) || null
        return Promise.resolve(found).then(resolve, reject)
      },
    }))

    vi.spyOn(Category, 'findById').mockImplementation((id) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const found = categories.find((c) => String(c._id) === String(id)) || null
        return Promise.resolve(found).then(resolve, reject)
      },
    }))

    vi.spyOn(Product, 'find').mockImplementation((filter) => {
      const state = { populate: false, sort: null, skip: 0, limit: null }
      const chain = {
        select() {
          return chain
        },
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
          if (state.populate) result = result.map(populateCat)
          return Promise.resolve(result).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Product, 'countDocuments').mockImplementation(async (filter) => {
      return products.filter((p) => matchesFilter(p, filter)).length
    })

    vi.spyOn(Collection, 'find').mockImplementation((filter) => {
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
          let result = collections.filter((c) => matchesFilter(c, filter))
          if (state.sort) result = [...result].sort(createSortComparator(state.sort))
          if (state.skip) result = result.slice(state.skip)
          if (state.limit !== null) result = result.slice(0, state.limit)
          if (state.populate) result = result.map(populateCat)
          return Promise.resolve(result).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Collection, 'countDocuments').mockImplementation(async (filter) => {
      return collections.filter((c) => matchesFilter(c, filter)).length
    })

    vi.spyOn(Collection, 'findOne').mockImplementation((filter) => {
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
          const found = collections.find((c) => matchesFilter(c, filter)) || null
          return Promise.resolve(found && state.populate ? populateCat(found) : found).then(
            resolve,
            reject,
          )
        },
      }
      return chain
    })

    vi.spyOn(Collection, 'findById').mockImplementation((id) => {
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
          const found = collections.find((c) => String(c._id) === String(id)) || null
          return Promise.resolve(found && state.populate ? populateCat(found) : found).then(
            resolve,
            reject,
          )
        },
      }
      return chain
    })

    vi.spyOn(Collection, 'create').mockImplementation(async (payload) => {
      const created = {
        ...payload,
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      collections.push(created)
      return created
    })

    vi.spyOn(Collection, 'findByIdAndUpdate').mockImplementation((id, updateObj) => {
      const chain = {
        populate() {
          return chain
        },
        then(resolve, reject) {
          const idx = collections.findIndex((c) => String(c._id) === String(id))
          if (idx === -1) return Promise.resolve(null).then(resolve, reject)
          collections[idx] = {
            ...collections[idx],
            ...(updateObj.$set || {}),
            updatedAt: new Date(),
          }
          return Promise.resolve(populateCat(collections[idx])).then(resolve, reject)
        },
      }
      return chain
    })
  })

  it('lists active collections with accurate activeProductCount (excluding inactive products)', async () => {
    const res = await request(app).get('/api/collections')
    expect(res.status).toBe(200)
    expect(res.body.data.collections.map((c) => c.slug)).toEqual([
      'living-edit',
      'bedroom-retreat',
    ])
    expect(res.body.data.collections[0].activeProductCount).toBe(3)
  })

  it('supports search, category, featured filter, and sorting', async () => {
    const searched = await request(app).get('/api/collections?search=living')
    expect(searched.body.data.collections.map((c) => c.slug)).toEqual(['living-edit'])

    const byCat = await request(app).get('/api/collections?category=bedroom')
    expect(byCat.body.data.collections.map((c) => c.slug)).toEqual(['bedroom-retreat'])

    const featured = await request(app).get('/api/collections/featured')
    expect(featured.status).toBe(200)
    expect(featured.body.data.collections.map((c) => c.slug)).toEqual(['living-edit'])

    const desc = await request(app).get('/api/collections?sort=name-desc')
    expect(desc.body.data.collections.map((c) => c.slug)).toEqual([
      'living-edit',
      'bedroom-retreat',
    ])
  })

  it('returns collection details by slug and 404 for invalid/inactive collections', async () => {
    const ok = await request(app).get('/api/collections/living-edit')
    expect(ok.status).toBe(200)
    expect(ok.body.data.collection.name).toBe('The Living Edit')
    expect(ok.body.data.collection.activeProductCount).toBe(3)

    expect((await request(app).get('/api/collections/unknown')).status).toBe(404)
    expect((await request(app).get('/api/collections/archived-edit')).status).toBe(404)
    expect((await request(app).get('/api/collections/archived-edit/products')).status).toBe(404)
  })

  it('preserves curated product order and supports filtering, sorting, and pagination', async () => {
    const curated = await request(app).get('/api/collections/living-edit/products')
    expect(curated.status).toBe(200)
    expect(curated.body.data.products.map((p) => p.slug)).toEqual([
      'haven-accent-chair',
      'arlo-lounge-sofa',
      'nordic-oak-coffee-table',
    ])

    const byPrice = await request(app).get(
      '/api/collections/living-edit/products?sort=price-low-to-high&availability=in-stock',
    )
    expect(byPrice.body.data.products.map((p) => p.slug)).toEqual([
      'nordic-oak-coffee-table',
      'arlo-lounge-sofa',
    ])

    const paged = await request(app).get('/api/collections/living-edit/products?page=2&limit=2')
    expect(paged.body.data.products).toHaveLength(1)
    expect(paged.body.data.pagination.hasPreviousPage).toBe(true)
    expect(paged.body.data.pagination.totalProducts).toBe(3)
  })

  it('blocks unauthenticated and customer users from admin write endpoints', async () => {
    const payload = { name: 'Modern Dining' }
    expect((await request(app).post('/api/collections').send(payload)).status).toBe(401)
    expect(
      (await request(app).post('/api/collections').set('Cookie', customerCookie).send(payload)).status,
    ).toBe(403)
    expect(
      (
        await request(app)
          .patch(`/api/collections/${livingEditId}`)
          .set('Cookie', customerCookie)
          .send({ name: 'Renamed' })
      ).status,
    ).toBe(403)
    expect(
      (
        await request(app)
          .delete(`/api/collections/${livingEditId}`)
          .set('Cookie', customerCookie)
      ).status,
    ).toBe(403)
  })

  it('allows admin to create (with slug auto-gen), update, soft-delete, and rejects duplicates/invalid refs', async () => {
    const created = await request(app)
      .post('/api/collections')
      .set('Cookie', adminCookie)
      .send({
        name: 'Modern Dining',
        products: [String(sofaId), String(tableId)],
        category: String(livingCatId),
        isFeatured: true,
        displayOrder: 3,
      })
    expect(created.status).toBe(201)
    expect(created.body.data.collection.slug).toBe('modern-dining')

    const dupSlug = await request(app)
      .post('/api/collections')
      .set('Cookie', adminCookie)
      .send({ name: 'Living Edit Dup', slug: 'living-edit' })
    expect(dupSlug.status).toBe(409)

    const dupProducts = await request(app)
      .post('/api/collections')
      .set('Cookie', adminCookie)
      .send({
        name: 'Dup Products',
        products: [String(sofaId), String(sofaId)],
      })
    expect(dupProducts.status).toBe(400)

    const badProduct = await request(app)
      .post('/api/collections')
      .set('Cookie', adminCookie)
      .send({
        name: 'Bad Product Ref',
        products: [String(new mongoose.Types.ObjectId())],
      })
    expect(badProduct.status).toBe(400)

    const badCategory = await request(app)
      .post('/api/collections')
      .set('Cookie', adminCookie)
      .send({
        name: 'Bad Category Ref',
        category: String(new mongoose.Types.ObjectId()),
      })
    expect(badCategory.status).toBe(400)

    const id = created.body.data.collection.id
    const updated = await request(app)
      .patch(`/api/collections/${id}`)
      .set('Cookie', adminCookie)
      .send({ subtitle: 'Gathered Around Solid Timber.' })
    expect(updated.status).toBe(200)
    expect(updated.body.data.collection.subtitle).toBe('Gathered Around Solid Timber.')

    const deleted = await request(app)
      .delete(`/api/collections/${id}`)
      .set('Cookie', adminCookie)
    expect(deleted.status).toBe(200)
    expect(deleted.body.data.collection.isActive).toBe(false)
  })
})
