import mongoose from 'mongoose'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'

const { default: app } = await import('../src/app.js')
const { default: Category } = await import('../src/models/Category.js')
const { default: Offer } = await import('../src/models/Offer.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: User } = await import('../src/models/User.js')
const { calculateOfferDiscount } = await import('../src/services/offerService.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')

function matchesFilter(doc, filter = {}) {
  for (const [key, condition] of Object.entries(filter)) {
    if (key === '$or') {
      if (!condition.some((branch) => matchesFilter(doc, branch))) return false
      continue
    }
    if (key === '$and') {
      if (!condition.every((branch) => matchesFilter(doc, branch))) return false
      continue
    }
    const val = doc[key]
    if (
      condition &&
      typeof condition === 'object' &&
      !(condition instanceof mongoose.Types.ObjectId) &&
      !(condition instanceof Date) &&
      !Array.isArray(condition)
    ) {
      if ('$regex' in condition) {
        const re = new RegExp(condition.$regex, condition.$options || '')
        const targets = Array.isArray(val) ? val : [String(val ?? '')]
        if (!targets.some((t) => re.test(String(t)))) return false
        continue
      }
      if ('$ne' in condition && String(val) === String(condition.$ne)) return false
      if ('$in' in condition) {
        const values = Array.isArray(val) ? val.map(String) : [String(val)]
        if (!condition.$in.some((id) => values.includes(String(id)))) return false
        continue
      }
      if ('$lte' in condition) {
        if (new Date(val).getTime() > new Date(condition.$lte).getTime()) return false
        continue
      }
      if ('$gte' in condition) {
        if (new Date(val).getTime() < new Date(condition.$gte).getTime()) return false
        continue
      }
      continue
    }
    if (Array.isArray(val)) {
      if (!val.some((item) => String(item) === String(condition))) return false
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

describe('AUREVA Promotional Offers & Campaign APIs', () => {
  let categories
  let products
  let offers
  let livingCatId
  let bedroomCatId
  let sofaId
  let tableId
  let bedId
  let inactiveProdId
  let livingOfferId
  let bedroomOfferId
  let expiredOfferId
  let customerCookie
  let adminCookie

  beforeEach(() => {
    vi.restoreAllMocks()

    livingCatId = new mongoose.Types.ObjectId()
    bedroomCatId = new mongoose.Types.ObjectId()
    sofaId = new mongoose.Types.ObjectId()
    tableId = new mongoose.Types.ObjectId()
    bedId = new mongoose.Types.ObjectId()
    inactiveProdId = new mongoose.Types.ObjectId()
    livingOfferId = new mongoose.Types.ObjectId()
    bedroomOfferId = new mongoose.Types.ObjectId()
    expiredOfferId = new mongoose.Types.ObjectId()

    categories = [
      { _id: livingCatId, name: 'Living Room', slug: 'living-room', image: '/img/cat-living.jpg', isActive: true },
      { _id: bedroomCatId, name: 'Bedroom', slug: 'bedroom', image: '/img/cat-bedroom.jpg', isActive: true },
    ]

    products = [
      {
        _id: sofaId,
        name: 'Arlo Lounge Sofa',
        slug: 'arlo-lounge-sofa',
        description: 'Bouclé three-seater sofa',
        category: livingCatId,
        price: 48999,
        compareAtPrice: 56999,
        sku: 'LIV-ARLO-001',
        stock: 6,
        thumbnail: '/img/arlo.jpg',
        images: ['/img/arlo.jpg'],
        isActive: true,
        isFeatured: true,
        averageRating: 4.9,
        reviewCount: 40,
        tags: ['sofa'],
        createdAt: new Date('2026-10-01'),
      },
      {
        _id: tableId,
        name: 'Nordic Oak Coffee Table',
        slug: 'nordic-oak-coffee-table',
        description: 'Solid oak table',
        category: livingCatId,
        price: 12499,
        sku: 'LIV-NORD-002',
        stock: 10,
        thumbnail: '/img/nordic.jpg',
        images: ['/img/nordic.jpg'],
        isActive: true,
        isFeatured: true,
        averageRating: 4.7,
        reviewCount: 25,
        tags: ['table'],
        createdAt: new Date('2026-11-01'),
      },
      {
        _id: bedId,
        name: 'Solace King Bed',
        slug: 'solace-king-bed',
        description: 'King platform bed',
        category: bedroomCatId,
        price: 54999,
        sku: 'BED-SOLA-003',
        stock: 4,
        thumbnail: '/img/solace.jpg',
        images: ['/img/solace.jpg'],
        isActive: true,
        isFeatured: false,
        averageRating: 4.8,
        reviewCount: 18,
        tags: ['bed'],
        createdAt: new Date('2026-11-15'),
      },
      {
        _id: inactiveProdId,
        name: 'Inactive Sofa',
        slug: 'inactive-sofa',
        description: 'Hidden',
        category: livingCatId,
        price: 20000,
        sku: 'LIV-OFF-999',
        stock: 1,
        isActive: false,
        tags: [],
        createdAt: new Date('2026-11-16'),
      },
    ]

    offers = [
      {
        _id: bedroomOfferId,
        title: 'Bedroom Comfort Sale',
        slug: 'bedroom-comfort-sale',
        subtitle: 'Serene Pieces for Restful Evenings.',
        description: 'Selected beds and nightstands.',
        discountLabel: 'Up to 20% OFF',
        bannerImage: '/img/insp-bedroom.jpg',
        thumbnail: '/img/insp-bedroom.jpg',
        applicableProducts: [bedId],
        applicableCategories: [bedroomCatId],
        discountType: 'fixed',
        discountValue: 5000,
        maximumDiscount: null,
        minimumOrderAmount: 30000,
        startDate: new Date('2026-01-01'),
        endDate: new Date('2027-12-31'),
        isActive: true,
        priority: 2,
        terms: ['Applies to selected Bedroom items.'],
        displayFrequency: 'page-load',
        ctaText: 'Claim Offer',
        createdAt: new Date('2026-10-02'),
      },
      {
        _id: livingOfferId,
        title: 'Living Room Refresh',
        slug: 'living-room-refresh',
        subtitle: 'Quiet Comfort for Gathering Spaces.',
        description: 'Selected sofas and coffee tables.',
        discountLabel: 'Up to 25% OFF',
        bannerImage: '/img/insp-living.jpg',
        thumbnail: '/img/insp-living.jpg',
        applicableProducts: [sofaId, tableId, inactiveProdId],
        applicableCategories: [livingCatId],
        discountType: 'percentage',
        discountValue: 25,
        maximumDiscount: 10000,
        minimumOrderAmount: 15000,
        startDate: new Date('2026-01-01'),
        endDate: new Date('2027-12-31'),
        isActive: true,
        priority: 1,
        terms: ['Applies to selected Living Room items.'],
        displayFrequency: 'page-load',
        ctaText: 'Claim Offer',
        createdAt: new Date('2026-10-01'),
      },
      {
        _id: expiredOfferId,
        title: 'Old Expired Sale',
        slug: 'old-expired-sale',
        discountLabel: '10% OFF',
        applicableProducts: [sofaId],
        applicableCategories: [],
        discountType: 'percentage',
        discountValue: 10,
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-12-31'),
        isActive: true,
        priority: 1,
        terms: [],
        createdAt: new Date('2025-01-01'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        title: 'Inactive Draft Offer',
        slug: 'inactive-draft-offer',
        discountLabel: '15% OFF',
        applicableProducts: [],
        applicableCategories: [livingCatId],
        discountType: 'percentage',
        discountValue: 15,
        startDate: new Date('2026-01-01'),
        endDate: new Date('2027-12-31'),
        isActive: false,
        priority: 1,
        terms: [],
        createdAt: new Date('2026-10-03'),
      },
    ]

    const customerUser = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Neha',
      lastName: 'Verma',
      email: 'neha@example.com',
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

    const populateOffer = (doc) => ({
      ...doc,
      applicableProducts: (doc.applicableProducts || []).map(
        (id) => products.find((p) => String(p._id) === String(id)) || id,
      ),
      applicableCategories: (doc.applicableCategories || []).map(
        (id) => categories.find((c) => String(c._id) === String(id)) || id,
      ),
    })

    const populateProduct = (doc) => ({
      ...doc,
      category: categories.find((c) => String(c._id) === String(doc.category)) || doc.category,
    })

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

    vi.spyOn(Category, 'find').mockImplementation((filter) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        return Promise.resolve(categories.filter((c) => matchesFilter(c, filter))).then(resolve, reject)
      },
    }))

    vi.spyOn(Category, 'findOne').mockImplementation((filter) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        return Promise.resolve(categories.find((c) => matchesFilter(c, filter)) || null).then(resolve, reject)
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
          if (state.populate) result = result.map(populateProduct)
          return Promise.resolve(result).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Product, 'countDocuments').mockImplementation(async (filter) => {
      return products.filter((p) => matchesFilter(p, filter)).length
    })

    vi.spyOn(Offer, 'find').mockImplementation((filter) => {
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
          let result = offers.filter((o) => matchesFilter(o, filter))
          if (state.sort) result = [...result].sort(createSortComparator(state.sort))
          if (state.skip) result = result.slice(state.skip)
          if (state.limit !== null) result = result.slice(0, state.limit)
          if (state.populate) result = result.map(populateOffer)
          return Promise.resolve(result).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Offer, 'countDocuments').mockImplementation(async (filter) => {
      return offers.filter((o) => matchesFilter(o, filter)).length
    })

    vi.spyOn(Offer, 'findOne').mockImplementation((filter) => {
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
          const found = offers.find((o) => matchesFilter(o, filter)) || null
          return Promise.resolve(found && state.populate ? populateOffer(found) : found).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Offer, 'findById').mockImplementation((id) => {
      const state = { populate: false }
      const chain = {
        populate() {
          state.populate = true
          return chain
        },
        then(resolve, reject) {
          const found = offers.find((o) => String(o._id) === String(id)) || null
          return Promise.resolve(found && state.populate ? populateOffer(found) : found).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Offer, 'create').mockImplementation(async (payload) => {
      const created = {
        ...payload,
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      offers.push(created)
      return created
    })

    vi.spyOn(Offer, 'findByIdAndUpdate').mockImplementation((id, updateObj) => {
      const chain = {
        populate() {
          return chain
        },
        then(resolve, reject) {
          const idx = offers.findIndex((o) => String(o._id) === String(id))
          if (idx === -1) return Promise.resolve(null).then(resolve, reject)
          offers[idx] = {
            ...offers[idx],
            ...(updateObj.$set || {}),
            updatedAt: new Date(),
          }
          return Promise.resolve(populateOffer(offers[idx])).then(resolve, reject)
        },
      }
      return chain
    })
  })

  it('lists only currently active & valid offers sorted by priority without coupon codes', async () => {
    const res = await request(app).get('/api/offers')
    expect(res.status).toBe(200)
    expect(res.body.data.offers.map((o) => o.slug)).toEqual([
      'living-room-refresh',
      'bedroom-comfort-sale',
    ])
    expect(res.body.data.offers[0].couponCode).toBeUndefined()
  })

  it('returns featured offers sorted by priority for popup carousel', async () => {
    const res = await request(app).get('/api/offers/featured?limit=2')
    expect(res.status).toBe(200)
    expect(res.body.data.offers.map((o) => o.slug)).toEqual([
      'living-room-refresh',
      'bedroom-comfort-sale',
    ])
  })

  it('returns offer details by slug hiding inactive products, and 404 for expired/inactive offers', async () => {
    const ok = await request(app).get('/api/offers/living-room-refresh')
    expect(ok.status).toBe(200)
    expect(ok.body.data.offer.applicableProducts.map((p) => p.slug)).toEqual([
      'arlo-lounge-sofa',
      'nordic-oak-coffee-table',
    ])
    expect(ok.body.data.offer.couponCode).toBeUndefined()

    expect((await request(app).get('/api/offers/old-expired-sale')).status).toBe(404)
    expect((await request(app).get('/api/offers/inactive-draft-offer')).status).toBe(404)
    expect((await request(app).get('/api/offers/missing')).status).toBe(404)
  })

  it('returns eligible active products with pagination and sorting', async () => {
    const res = await request(app).get(
      '/api/offers/living-room-refresh/products?page=1&limit=1&sort=price-high-to-low',
    )
    expect(res.status).toBe(200)
    expect(res.body.data.products.map((p) => p.slug)).toEqual(['arlo-lounge-sofa'])
    expect(res.body.data.pagination.totalProducts).toBe(2)
    expect(res.body.data.pagination.hasNextPage).toBe(true)
  })

  it('calculates percentage discount with maximumDiscount cap and product/category eligibility', () => {
    const offer = offers.find((o) => o.slug === 'living-room-refresh')
    const sofa = products.find((p) => p.slug === 'arlo-lounge-sofa')
    const bed = products.find((p) => p.slug === 'solace-king-bed')

    // Sofa (48,999) eligible: 25% = 12,250, capped by maximumDiscount = 10,000! Bed excluded!
    const result = calculateOfferDiscount({
      offer,
      items: [
        { product: sofa, quantity: 1 },
        { product: bed, quantity: 1 },
      ],
    })
    expect(result.eligible).toBe(true)
    expect(result.eligibleSubtotal).toBe(48999)
    expect(result.orderSubtotal).toBe(48999 + 54999)
    expect(result.discountAmount).toBe(10000)

    // Ineligible item only
    const noneEligible = calculateOfferDiscount({
      offer,
      items: [{ product: bed, quantity: 1 }],
    })
    expect(noneEligible.eligible).toBe(false)
    expect(noneEligible.discountAmount).toBe(0)

    // Below minimumOrderAmount (table 12,499 < 15,000)
    const table = products.find((p) => p.slug === 'nordic-oak-coffee-table')
    const belowMin = calculateOfferDiscount({
      offer,
      items: [{ product: table, quantity: 1 }],
    })
    expect(belowMin.eligible).toBe(false)
    expect(belowMin.discountAmount).toBe(0)
  })

  it('calculates fixed discount, clamps at eligible subtotal, and rejects expired/inactive offers', () => {
    const bedOffer = offers.find((o) => o.slug === 'bedroom-comfort-sale')
    const bed = products.find((p) => p.slug === 'solace-king-bed')

    const fixedOk = calculateOfferDiscount({
      offer: bedOffer,
      items: [{ product: bed, quantity: 1 }],
    })
    expect(fixedOk.eligible).toBe(true)
    expect(fixedOk.discountAmount).toBe(5000)

    // Fixed discount larger than eligible subtotal clamps strictly to subtotal
    const oversizedFixed = {
      ...bedOffer,
      discountValue: 100000,
      minimumOrderAmount: 0,
    }
    const clamped = calculateOfferDiscount({
      offer: oversizedFixed,
      items: [{ product: bed, quantity: 1 }],
    })
    expect(clamped.eligible).toBe(true)
    expect(clamped.discountAmount).toBe(bed.price)

    // Expired offer rejected
    const expired = offers.find((o) => o.slug === 'old-expired-sale')
    const expiredRes = calculateOfferDiscount({
      offer: expired,
      items: [{ product: products[0], quantity: 1 }],
    })
    expect(expiredRes.eligible).toBe(false)
    expect(expiredRes.discountAmount).toBe(0)
  })

  it('blocks customers from admin write endpoints and validates invalid refs/dates', async () => {
    const payload = {
      title: 'Dining Space Special',
      slug: 'dining-space-special',
      discountLabel: 'Up to 15% OFF',
      discountType: 'percentage',
      discountValue: 15,
      applicableProducts: [String(sofaId)],
      applicableCategories: [String(livingCatId)],
      startDate: '2026-01-01',
      endDate: '2027-12-31',
      priority: 3,
    }

    expect((await request(app).post('/api/offers').send(payload)).status).toBe(401)
    expect(
      (await request(app).post('/api/offers').set('Cookie', customerCookie).send(payload)).status,
    ).toBe(403)

    // Invalid product reference
    const badProd = await request(app)
      .post('/api/offers')
      .set('Cookie', adminCookie)
      .send({ ...payload, applicableProducts: [String(new mongoose.Types.ObjectId())] })
    expect(badProd.status).toBe(400)

    // Invalid category reference
    const badCat = await request(app)
      .post('/api/offers')
      .set('Cookie', adminCookie)
      .send({ ...payload, applicableCategories: [String(new mongoose.Types.ObjectId())] })
    expect(badCat.status).toBe(400)

    // Valid admin create → update → soft delete
    const created = await request(app)
      .post('/api/offers')
      .set('Cookie', adminCookie)
      .send({ ...payload, couponCode: 'SHOULD_BE_STRIPPED' })
    expect(created.status).toBe(201)
    expect(created.body.data.offer.couponCode).toBeUndefined()

    const dup = await request(app)
      .post('/api/offers')
      .set('Cookie', adminCookie)
      .send(payload)
    expect(dup.status).toBe(409)

    const id = created.body.data.offer.id
    const updated = await request(app)
      .patch(`/api/offers/${id}`)
      .set('Cookie', adminCookie)
      .send({ discountLabel: 'Up to 18% OFF' })
    expect(updated.status).toBe(200)
    expect(updated.body.data.offer.discountLabel).toBe('Up to 18% OFF')

    const badPctUpdate = await request(app)
      .patch(`/api/offers/${id}`)
      .set('Cookie', adminCookie)
      .send({ discountValue: 150 })
    expect(badPctUpdate.status).toBe(400)

    const deleted = await request(app)
      .delete(`/api/offers/${id}`)
      .set('Cookie', adminCookie)
    expect(deleted.status).toBe(200)
  })
})
