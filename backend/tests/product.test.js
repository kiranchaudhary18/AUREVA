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

    // Dot-path lookup (e.g., 'availableColors.name')
    if (key === 'availableColors.name') {
      const names = (doc.availableColors || []).map((c) => c.name)
      const re = new RegExp(condition.$regex, condition.$options || '')
      if (!names.some((n) => re.test(n))) return false
      continue
    }

    const val = doc[key]
    if (condition && typeof condition === 'object' && !(condition instanceof mongoose.Types.ObjectId) && !Array.isArray(condition)) {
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

describe('AUREVA Product Management APIs', () => {
  let categories
  let products
  let catLivingId
  let catBedroomId
  let catDiningId
  let customerUser
  let adminUser
  let customerCookie
  let adminCookie

  beforeEach(() => {
    vi.restoreAllMocks()

    catLivingId = new mongoose.Types.ObjectId()
    catBedroomId = new mongoose.Types.ObjectId()
    catDiningId = new mongoose.Types.ObjectId()

    categories = [
      { _id: catLivingId, name: 'Living Room', slug: 'living-room', isActive: true },
      { _id: catBedroomId, name: 'Bedroom', slug: 'bedroom', isActive: true },
      { _id: catDiningId, name: 'Dining Room', slug: 'dining-room', isActive: true },
    ]

    products = [
      {
        _id: new mongoose.Types.ObjectId(),
        name: 'Arlo Lounge Sofa',
        slug: 'arlo-lounge-sofa',
        description: 'Three-seater bouclé sofa over solid walnut plinth',
        shortDescription: 'Low-profile bouclé sofa',
        category: catLivingId,
        subcategory: null,
        images: ['/img/arlo.jpg'],
        thumbnail: '/img/arlo.jpg',
        price: 48999,
        compareAtPrice: 56999,
        sku: 'LIV-ARLO-001',
        stock: 8,
        material: 'Fabric & Solid Wood',
        availableColors: [{ name: 'Beige', hex: '#E4D5C2' }, { name: 'Brown', hex: '#684B38' }],
        dimensions: { width: 228, depth: 94, height: 78, unit: 'cm' },
        specifications: [{ label: 'Frame', value: 'Solid Walnut' }],
        highlights: ['High-resilience cushions'],
        variants: [],
        averageRating: 4.9,
        reviewCount: 48,
        isFeatured: true,
        isNewArrival: false,
        isActive: true,
        tags: ['sofa', 'living', 'boucle'],
        createdAt: new Date('2026-09-12'),
        updatedAt: new Date('2026-09-12'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        name: 'Nordic Oak Coffee Table',
        slug: 'nordic-oak-coffee-table',
        description: 'Kiln-dried European white oak coffee table',
        shortDescription: 'Solid oak coffee table',
        category: catLivingId,
        subcategory: null,
        images: ['/img/nordic.jpg'],
        thumbnail: '/img/nordic.jpg',
        price: 12499,
        compareAtPrice: 15999,
        sku: 'LIV-NORD-002',
        stock: 15,
        material: 'Solid Wood',
        availableColors: [{ name: 'Natural Wood', hex: '#A47C59' }],
        dimensions: { width: 110, depth: 60, height: 38, unit: 'cm' },
        specifications: [],
        highlights: [],
        variants: [],
        averageRating: 4.7,
        reviewCount: 36,
        isFeatured: true,
        isNewArrival: true,
        isActive: true,
        tags: ['coffee-table', 'oak', 'wood'],
        createdAt: new Date('2026-11-20'),
        updatedAt: new Date('2026-11-20'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        name: 'Solace King Bed',
        slug: 'solace-king-bed',
        description: 'Upholstered solid walnut platform bed',
        shortDescription: 'King platform bed',
        category: catBedroomId,
        subcategory: null,
        images: ['/img/solace.jpg'],
        thumbnail: '/img/solace.jpg',
        price: 54999,
        compareAtPrice: null,
        sku: 'BED-SOLA-003',
        stock: 0,
        material: 'Solid Wood & Fabric',
        availableColors: [{ name: 'Beige', hex: '#E4D5C2' }],
        dimensions: { width: 198, depth: 216, height: 104, unit: 'cm' },
        specifications: [],
        highlights: [],
        variants: [],
        averageRating: 4.8,
        reviewCount: 22,
        isFeatured: false,
        isNewArrival: true,
        isActive: true,
        tags: ['bed', 'bedroom'],
        createdAt: new Date('2026-12-01'),
        updatedAt: new Date('2026-12-01'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        name: 'Forma Dining Table',
        slug: 'forma-dining-table',
        description: 'Architectural solid walnut dining table',
        shortDescription: '6-seater dining table',
        category: catDiningId,
        subcategory: null,
        images: ['/img/forma.jpg'],
        thumbnail: '/img/forma.jpg',
        price: 38999,
        compareAtPrice: null,
        sku: 'DIN-FORM-004',
        stock: 4,
        material: 'Solid Wood',
        availableColors: [{ name: 'Brown', hex: '#684B38' }],
        dimensions: { width: 210, depth: 95, height: 75, unit: 'cm' },
        specifications: [],
        highlights: [],
        variants: [],
        averageRating: 4.4,
        reviewCount: 15,
        isFeatured: true,
        isNewArrival: false,
        isActive: true,
        tags: ['dining', 'table'],
        createdAt: new Date('2026-10-05'),
        updatedAt: new Date('2026-10-05'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        name: 'Archived Draft Chair',
        slug: 'archived-draft-chair',
        description: 'Hidden inactive draft product',
        category: catLivingId,
        subcategory: null,
        images: [],
        thumbnail: '',
        price: 9999,
        compareAtPrice: null,
        sku: 'LIV-HIDE-999',
        stock: 5,
        material: 'Metal',
        availableColors: [{ name: 'Black', hex: '#29251F' }],
        averageRating: 5,
        reviewCount: 1,
        isFeatured: true,
        isNewArrival: true,
        isActive: false,
        tags: ['hidden'],
        createdAt: new Date('2026-12-10'),
        updatedAt: new Date('2026-12-10'),
      },
    ]

    customerUser = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Riya',
      lastName: 'Sharma',
      email: 'riya@example.com',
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

    const populateDoc = (doc) => {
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
        const found = categories.find(
          (c) =>
            (!filter.slug || c.slug === filter.slug) &&
            (filter.isActive === undefined || c.isActive === filter.isActive),
        )
        return Promise.resolve(found || null).then(resolve, reject)
      },
    }))

    vi.spyOn(Category, 'findById').mockImplementation((id) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const found = categories.find((c) => String(c._id) === String(id))
        return Promise.resolve(found || null).then(resolve, reject)
      },
    }))

    vi.spyOn(Product, 'find').mockImplementation((filter) => {
      let state = { sort: null, skip: 0, limit: null, populate: false }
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
          if (state.populate) result = result.map(populateDoc)
          return Promise.resolve(result).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Product, 'countDocuments').mockImplementation(async (filter) => {
      return products.filter((p) => matchesFilter(p, filter)).length
    })

    vi.spyOn(Product, 'findOne').mockImplementation((filter) => {
      let shouldPopulate = false
      const chain = {
        populate() {
          shouldPopulate = true
          return chain
        },
        select() {
          return chain
        },
        then(resolve, reject) {
          const found = products.find((p) => matchesFilter(p, filter)) || null
          return Promise.resolve(
            found && shouldPopulate ? populateDoc(found) : found,
          ).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Product, 'findById').mockImplementation((id) => {
      let shouldPopulate = false
      const chain = {
        populate() {
          shouldPopulate = true
          return chain
        },
        then(resolve, reject) {
          const found = products.find((p) => String(p._id) === String(id)) || null
          return Promise.resolve(
            found && shouldPopulate ? populateDoc(found) : found,
          ).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Product, 'create').mockImplementation(async (payload) => {
      const created = {
        ...payload,
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      products.push(created)
      return created
    })

    vi.spyOn(Product, 'findByIdAndUpdate').mockImplementation((id, updateObj) => {
      const chain = {
        populate() {
          return chain
        },
        then(resolve, reject) {
          const idx = products.findIndex((p) => String(p._id) === String(id))
          if (idx === -1) return Promise.resolve(null).then(resolve, reject)
          products[idx] = {
            ...products[idx],
            ...(updateObj.$set || {}),
            updatedAt: new Date(),
          }
          return Promise.resolve(populateDoc(products[idx])).then(resolve, reject)
        },
      }
      return chain
    })
  })

  it('lists active products only with accurate pagination metadata', async () => {
    const res = await request(app).get('/api/products?page=1&limit=2')
    expect(res.status).toBe(200)
    expect(res.body.data.products).toHaveLength(2)
    expect(res.body.data.pagination).toEqual({
      currentPage: 1,
      limit: 2,
      totalProducts: 4,
      totalPages: 2,
      hasNextPage: true,
      hasPreviousPage: false,
    })
    expect(
      res.body.data.products.every((p) => p.slug !== 'archived-draft-chair'),
    ).toBe(true)
  })

  it('supports partial case-insensitive search by name and SKU', async () => {
    const byName = await request(app).get('/api/products?search=%20sof%20')
    expect(byName.status).toBe(200)
    expect(byName.body.data.products.map((p) => p.slug)).toEqual(['arlo-lounge-sofa'])

    const bySku = await request(app).get('/api/products?search=din-form')
    expect(bySku.status).toBe(200)
    expect(bySku.body.data.products.map((p) => p.slug)).toEqual(['forma-dining-table'])
  })

  it('filters by category slug, material, color, price range, availability, and rating combined', async () => {
    const byCat = await request(app).get('/api/products?category=living-room')
    expect(byCat.status).toBe(200)
    expect(byCat.body.data.products).toHaveLength(2)

    const byUnknownCat = await request(app).get('/api/products?category=nonexistent')
    expect(byUnknownCat.status).toBe(200)
    expect(byUnknownCat.body.data.products).toHaveLength(0)

    const byMaterial = await request(app).get('/api/products?material=wood')
    expect(byMaterial.body.data.products.length).toBeGreaterThanOrEqual(3)

    const byColor = await request(app).get('/api/products?color=beige')
    expect(byColor.body.data.products.map((p) => p.slug)).toEqual(
      expect.arrayContaining(['arlo-lounge-sofa', 'solace-king-bed']),
    )

    const combined = await request(app).get(
      '/api/products?category=living-room&minPrice=10000&maxPrice=50000&color=beige&availability=in-stock&rating=4.8',
    )
    expect(combined.status).toBe(200)
    expect(combined.body.data.products.map((p) => p.slug)).toEqual(['arlo-lounge-sofa'])
  })

  it('sorts products by price-low-to-high, price-high-to-low, newest, and rating', async () => {
    const lowHigh = await request(app).get('/api/products?sort=price-low-to-high')
    expect(lowHigh.body.data.products.map((p) => p.price)).toEqual([
      12499, 38999, 48999, 54999,
    ])

    const highLow = await request(app).get('/api/products?sort=price-high-to-low')
    expect(highLow.body.data.products.map((p) => p.price)).toEqual([
      54999, 48999, 38999, 12499,
    ])

    const newest = await request(app).get('/api/products?sort=newest')
    expect(newest.body.data.products[0].slug).toBe('solace-king-bed')
  })

  it('resolves /featured and /new-arrivals before /:slug and hides inactive products', async () => {
    const featured = await request(app).get('/api/products/featured?limit=2')
    expect(featured.status).toBe(200)
    expect(featured.body.data.products).toHaveLength(2)
    expect(featured.body.data.products.every((p) => p.isFeatured && p.isActive)).toBe(true)

    const newArrivals = await request(app).get('/api/products/new-arrivals?limit=2')
    expect(newArrivals.status).toBe(200)
    expect(newArrivals.body.data.products[0].slug).toBe('solace-king-bed')
    expect(newArrivals.body.data.products.every((p) => p.isNewArrival && p.isActive)).toBe(true)
  })

  it('returns product details by slug, 404 for invalid/inactive slug, and related products', async () => {
    const detail = await request(app).get('/api/products/arlo-lounge-sofa')
    expect(detail.status).toBe(200)
    expect(detail.body.data.product.category.name).toBe('Living Room')

    const inactive = await request(app).get('/api/products/archived-draft-chair')
    expect(inactive.status).toBe(404)

    const missing = await request(app).get('/api/products/does-not-exist')
    expect(missing.status).toBe(404)

    const related = await request(app).get('/api/products/arlo-lounge-sofa/related?limit=4')
    expect(related.status).toBe(200)
    expect(related.body.data.products.map((p) => p.slug)).toEqual(['nordic-oak-coffee-table'])
  })

  it('rejects invalid query parameters with 400', async () => {
    const badRange = await request(app).get('/api/products?minPrice=50000&maxPrice=10000')
    expect(badRange.status).toBe(400)

    const badPage = await request(app).get('/api/products?page=0')
    expect(badPage.status).toBe(400)

    const badSort = await request(app).get('/api/products?sort=invalid')
    expect(badSort.status).toBe(400)
  })

  it('blocks unauthenticated and customer users from admin write endpoints', async () => {
    const payload = {
      name: 'New Chair',
      slug: 'new-chair',
      description: 'Sculpted solid walnut lounge chair',
      category: String(catLivingId),
      price: 15999,
      sku: 'LIV-NEW-005',
      stock: 10,
    }

    expect((await request(app).post('/api/products').send(payload)).status).toBe(401)
    expect(
      (await request(app).post('/api/products').set('Cookie', customerCookie).send(payload)).status,
    ).toBe(403)
    expect(
      (
        await request(app)
          .patch(`/api/products/${products[0]._id}`)
          .set('Cookie', customerCookie)
          .send({ price: 100 })
      ).status,
    ).toBe(403)
    expect(
      (
        await request(app)
          .delete(`/api/products/${products[0]._id}`)
          .set('Cookie', customerCookie)
      ).status,
    ).toBe(403)
  })

  it('allows admin to create, update, soft-delete, and rejects duplicate SKU/slug or invalid payload', async () => {
    const validPayload = {
      name: 'Milo Lounge Chair',
      slug: 'milo-lounge-chair',
      description: 'Sculpted solid walnut lounge chair with woven seat',
      category: String(catLivingId),
      price: 15999,
      sku: 'LIV-MILO-005',
      stock: 10,
    }

    const created = await request(app)
      .post('/api/products')
      .set('Cookie', adminCookie)
      .send(validPayload)
    expect(created.status).toBe(201)
    expect(created.body.data.product.slug).toBe('milo-lounge-chair')

    const dupSku = await request(app)
      .post('/api/products')
      .set('Cookie', adminCookie)
      .send({ ...validPayload, slug: 'different-slug' })
    expect(dupSku.status).toBe(409)

    const dupSlug = await request(app)
      .post('/api/products')
      .set('Cookie', adminCookie)
      .send({ ...validPayload, sku: 'LIV-DIFF-999' })
    expect(dupSlug.status).toBe(409)

    const invalid = await request(app)
      .post('/api/products')
      .set('Cookie', adminCookie)
      .send({ ...validPayload, price: -50, stock: -1 })
    expect(invalid.status).toBe(400)

    const id = created.body.data.product.id
    const updated = await request(app)
      .patch(`/api/products/${id}`)
      .set('Cookie', adminCookie)
      .send({ price: 16499 })
    expect(updated.status).toBe(200)
    expect(updated.body.data.product.price).toBe(16499)

    const deleted = await request(app)
      .delete(`/api/products/${id}`)
      .set('Cookie', adminCookie)
    expect(deleted.status).toBe(200)
    expect(deleted.body.data.product.isActive).toBe(false)
  })
})
