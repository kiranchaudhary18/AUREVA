import mongoose from 'mongoose'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'

const { default: app } = await import('../src/app.js')
const { default: Category } = await import('../src/models/Category.js')
const { default: Collection } = await import('../src/models/Collection.js')
const { default: Homepage } = await import('../src/models/Homepage.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: User } = await import('../src/models/User.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')

function matchesFilter(doc, filter = {}) {
  for (const [key, condition] of Object.entries(filter)) {
    const val = doc[key]
    if (
      condition &&
      typeof condition === 'object' &&
      !(condition instanceof mongoose.Types.ObjectId)
    ) {
      if ('$ne' in condition && String(val) === String(condition.$ne)) return false
      continue
    }
    if (String(val) !== String(condition)) return false
  }
  return true
}

describe('AUREVA Homepage & Interactive Hotspots APIs', () => {
  let sections
  let products
  let categories
  let collections
  let heroId
  let editorialId
  let inactiveSectionId
  let sofaId
  let inactiveProdId
  let livingCatId
  let livingColId
  let customerCookie
  let adminCookie

  beforeEach(() => {
    vi.restoreAllMocks()

    heroId = new mongoose.Types.ObjectId()
    editorialId = new mongoose.Types.ObjectId()
    inactiveSectionId = new mongoose.Types.ObjectId()
    sofaId = new mongoose.Types.ObjectId()
    inactiveProdId = new mongoose.Types.ObjectId()
    livingCatId = new mongoose.Types.ObjectId()
    livingColId = new mongoose.Types.ObjectId()

    products = [
      {
        _id: sofaId,
        name: 'Arlo Lounge Sofa',
        slug: 'arlo-lounge-sofa',
        thumbnail: '/img/arlo.jpg',
        price: 48999,
        compareAtPrice: 56999,
        isActive: true,
      },
      {
        _id: inactiveProdId,
        name: 'Hidden Sofa',
        slug: 'hidden-sofa',
        thumbnail: '',
        price: 10000,
        isActive: false,
      },
    ]

    categories = [
      {
        _id: livingCatId,
        name: 'Living Room',
        slug: 'living-room',
        image: '/img/cat-living.jpg',
        isActive: true,
      },
    ]

    collections = [
      {
        _id: livingColId,
        name: 'The Living Edit',
        slug: 'living-edit',
        thumbnail: '/img/cat-living.jpg',
        isActive: true,
      },
    ]

    const makeDoc = (raw) => {
      const doc = { ...raw, hotspots: (raw.hotspots || []).map((h) => ({ ...h })) }
      Object.defineProperty(doc, 'save', {
        enumerable: false,
        value: async () => {
          const idx = sections.findIndex((s) => String(s._id) === String(doc._id))
          if (idx >= 0) {
            sections[idx] = { ...doc, hotspots: doc.hotspots.map((h) => ({ ...h })), updatedAt: new Date() }
          }
          return doc
        },
      })
      return doc
    }

    sections = [
      {
        _id: editorialId,
        sectionId: 'homepage-editorial-banner',
        sectionType: 'editorial-banner',
        title: 'Less, But Better.',
        subtitle: 'Design Ethos',
        description: 'Intentional living.',
        image: '/img/editorial-banner.jpg',
        mobileImage: '',
        ctaText: 'Explore The Collection',
        ctaDestination: '/collections',
        displayOrder: 2,
        isActive: true,
        hotspots: [
          {
            hotspotId: 'editorial-sofa',
            furnitureName: 'Lounge Sofa',
            furnitureType: 'sofa',
            tagline: 'Structured comfort.',
            xPosition: 49,
            yPosition: 66,
            product: sofaId,
            category: livingCatId,
            collection: null,
            destinationUrl: '/shop?q=sofa',
            thumbnail: '',
            isActive: true,
            displayOrder: 2,
          },
          {
            hotspotId: 'editorial-inactive-spot',
            furnitureName: 'Old Chair',
            furnitureType: 'chair',
            tagline: 'Hidden.',
            xPosition: 20,
            yPosition: 70,
            product: null,
            category: null,
            collection: null,
            destinationUrl: '/shop',
            thumbnail: '',
            isActive: false,
            displayOrder: 1,
          },
        ],
        createdAt: new Date('2026-09-02'),
        updatedAt: new Date('2026-09-02'),
      },
      {
        _id: heroId,
        sectionId: 'homepage-hero',
        sectionType: 'hero',
        title: 'Where Comfort Meets Timeless Design.',
        subtitle: 'Autumn — Winter Collection',
        description: 'Discover thoughtfully crafted furniture.',
        image: '/img/hero.jpg',
        mobileImage: '',
        ctaText: 'Explore Collection',
        ctaDestination: '/collections',
        displayOrder: 1,
        isActive: true,
        hotspots: [
          {
            hotspotId: 'hero-sofa',
            furnitureName: 'Sofa',
            furnitureType: 'sofa',
            tagline: 'Your next favourite place to unwind.',
            xPosition: 65.5,
            yPosition: 68.5,
            product: sofaId,
            category: livingCatId,
            collection: livingColId,
            destinationUrl: '/shop?q=sofa',
            thumbnail: '',
            isActive: true,
            displayOrder: 1,
          },
          {
            hotspotId: 'hero-inactive-ref',
            furnitureName: 'Side Table',
            furnitureType: 'side-table',
            tagline: 'Points to inactive product.',
            xPosition: 47.2,
            yPosition: 77.5,
            product: inactiveProdId,
            category: null,
            collection: null,
            destinationUrl: '/collections/living',
            thumbnail: '',
            isActive: true,
            displayOrder: 2,
          },
        ],
        createdAt: new Date('2026-09-01'),
        updatedAt: new Date('2026-09-01'),
      },
      {
        _id: inactiveSectionId,
        sectionId: 'archived-banner',
        sectionType: 'lifestyle',
        title: 'Hidden Banner',
        image: '/img/old.jpg',
        displayOrder: 3,
        isActive: false,
        hotspots: [
          {
            hotspotId: 'hidden-spot',
            furnitureName: 'Hidden Table',
            xPosition: 50,
            yPosition: 50,
            destinationUrl: '/shop',
            isActive: true,
            displayOrder: 1,
          },
        ],
        createdAt: new Date('2026-08-01'),
        updatedAt: new Date('2026-08-01'),
      },
    ]

    const customerUser = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Karan',
      lastName: 'Gill',
      email: 'karan@example.com',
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

    const populateSection = (sec) => {
      if (!sec) return null
      return {
        ...sec,
        hotspots: (sec.hotspots || []).map((h) => ({
          ...h,
          product: h.product
            ? products.find((p) => String(p._id) === String(h.product)) || h.product
            : null,
          category: h.category
            ? categories.find((c) => String(c._id) === String(h.category)) || h.category
            : null,
          collection: h.collection
            ? collections.find((c) => String(c._id) === String(h.collection)) || h.collection
            : null,
        })),
      }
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

    vi.spyOn(Product, 'findOne').mockImplementation((filter) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const found = products.find((p) => matchesFilter(p, filter)) || null
        return Promise.resolve(found).then(resolve, reject)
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

    vi.spyOn(Collection, 'findOne').mockImplementation((filter) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const found = collections.find((c) => matchesFilter(c, filter)) || null
        return Promise.resolve(found).then(resolve, reject)
      },
    }))

    vi.spyOn(Homepage, 'find').mockImplementation((filter) => {
      const state = { populate: false, sort: false }
      const chain = {
        populate() {
          state.populate = true
          return chain
        },
        sort() {
          state.sort = true
          return chain
        },
        then(resolve, reject) {
          let result = sections.filter((s) => matchesFilter(s, filter))
          if (state.sort) {
            result = [...result].sort((a, b) => a.displayOrder - b.displayOrder)
          }
          if (state.populate) result = result.map(populateSection)
          return Promise.resolve(result).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Homepage, 'findOne').mockImplementation((filter) => {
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
          const found = sections.find((s) => matchesFilter(s, filter)) || null
          return Promise.resolve(found && state.populate ? populateSection(found) : found).then(
            resolve,
            reject,
          )
        },
      }
      return chain
    })

    vi.spyOn(Homepage, 'findById').mockImplementation((id) => {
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
          const found = sections.find((s) => String(s._id) === String(id)) || null
          if (!found) return Promise.resolve(null).then(resolve, reject)
          return Promise.resolve(
            state.populate ? populateSection(found) : makeDoc(found),
          ).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Homepage, 'create').mockImplementation(async (payload) => {
      const created = {
        ...payload,
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      sections.push(created)
      return created
    })

    vi.spyOn(Homepage, 'findByIdAndUpdate').mockImplementation((id, updateObj) => {
      const chain = {
        populate() {
          return chain
        },
        then(resolve, reject) {
          const idx = sections.findIndex((s) => String(s._id) === String(id))
          if (idx === -1) return Promise.resolve(null).then(resolve, reject)
          sections[idx] = {
            ...sections[idx],
            ...(updateObj.$set || {}),
            updatedAt: new Date(),
          }
          return Promise.resolve(populateSection(sections[idx])).then(resolve, reject)
        },
      }
      return chain
    })
  })

  it('returns active homepage sections sorted by displayOrder and hides inactive sections/hotspots/refs', async () => {
    const res = await request(app).get('/api/homepage')
    expect(res.status).toBe(200)
    expect(res.body.data.sections.map((s) => s.sectionKey)).toEqual([
      'homepage-hero',
      'homepage-editorial-banner',
    ])

    const hero = res.body.data.sections[0]
    expect(hero.hotspots[0].x).toBe(65.5)
    expect(hero.hotspots[0].y).toBe(68.5)
    expect(hero.hotspots[0].product.slug).toBe('arlo-lounge-sofa')
    // Inactive referenced product MUST be hidden (null)
    expect(hero.hotspots[1].product).toBeNull()

    const editorial = res.body.data.sections[1]
    expect(editorial.hotspots.map((h) => h.hotspotId)).toEqual(['editorial-sofa'])
  })

  it('fetches individual section by key and returns 404 for inactive or missing keys', async () => {
    const ok = await request(app).get('/api/homepage/sections/homepage-hero')
    expect(ok.status).toBe(200)
    expect(ok.body.data.section.title).toBe('Where Comfort Meets Timeless Design.')

    expect((await request(app).get('/api/homepage/sections/archived-banner')).status).toBe(404)
    expect((await request(app).get('/api/homepage/sections/nonexistent')).status).toBe(404)
  })

  it('returns active hotspots across active sections and filters by sectionKey', async () => {
    const all = await request(app).get('/api/homepage/hotspots')
    expect(all.status).toBe(200)
    expect(all.body.data.hotspots.map((h) => h.hotspotId)).toEqual([
      'hero-sofa',
      'hero-inactive-ref',
      'editorial-sofa',
    ])

    const heroOnly = await request(app).get('/api/homepage/hotspots?sectionKey=homepage-hero')
    expect(heroOnly.body.data.hotspots.map((h) => h.hotspotId)).toEqual([
      'hero-sofa',
      'hero-inactive-ref',
    ])
    expect(heroOnly.body.data.hotspots[0].section.sectionKey).toBe('homepage-hero')
  })

  it('blocks customers and unauthenticated users from admin section & hotspot routes', async () => {
    const secPayload = { sectionKey: 'new-section', title: 'New Section' }
    expect((await request(app).post('/api/homepage/sections').send(secPayload)).status).toBe(401)
    expect(
      (
        await request(app)
          .post('/api/homepage/sections')
          .set('Cookie', customerCookie)
          .send(secPayload)
      ).status,
    ).toBe(403)
    expect(
      (
        await request(app)
          .post(`/api/homepage/sections/${heroId}/hotspots`)
          .set('Cookie', customerCookie)
          .send({
            hotspotId: 'test-spot',
            furnitureName: 'Lamp',
            x: 50,
            y: 50,
            destinationUrl: '/shop',
          })
      ).status,
    ).toBe(403)
  })

  it('allows admin to create, update, and soft-deactivate homepage sections', async () => {
    const created = await request(app)
      .post('/api/homepage/sections')
      .set('Cookie', adminCookie)
      .send({
        sectionKey: 'homepage-newsletter',
        sectionType: 'newsletter',
        title: 'A Little Inspiration, Delivered.',
        displayOrder: 10,
      })
    expect(created.status).toBe(201)

    const dup = await request(app)
      .post('/api/homepage/sections')
      .set('Cookie', adminCookie)
      .send({ sectionKey: 'homepage-hero', title: 'Dup' })
    expect(dup.status).toBe(409)

    const id = created.body.data.section.id
    const updated = await request(app)
      .patch(`/api/homepage/sections/${id}`)
      .set('Cookie', adminCookie)
      .send({ subtitle: 'Monthly Notes' })
    expect(updated.status).toBe(200)
    expect(updated.body.data.section.subtitle).toBe('Monthly Notes')

    const deactivated = await request(app)
      .delete(`/api/homepage/sections/${id}`)
      .set('Cookie', adminCookie)
    expect(deactivated.status).toBe(200)
    expect(deactivated.body.data.section.isActive).toBe(false)
  })

  it('allows admin to add, update, and deactivate hotspots and validates coordinates, duplicates, and active refs', async () => {
    // Invalid coordinates (> 100 or < 0)
    const badCoords = await request(app)
      .post(`/api/homepage/sections/${heroId}/hotspots`)
      .set('Cookie', adminCookie)
      .send({
        hotspotId: 'bad-coords',
        furnitureName: 'Table',
        x: 105,
        y: -3,
        destinationUrl: '/shop',
      })
    expect(badCoords.status).toBe(400)

    // Missing destinationUrl and refs
    const noDest = await request(app)
      .post(`/api/homepage/sections/${heroId}/hotspots`)
      .set('Cookie', adminCookie)
      .send({
        hotspotId: 'no-dest',
        furnitureName: 'Table',
        x: 50,
        y: 50,
      })
    expect(noDest.status).toBe(400)

    // Inactive product ref rejected
    const inactiveRef = await request(app)
      .post(`/api/homepage/sections/${heroId}/hotspots`)
      .set('Cookie', adminCookie)
      .send({
        hotspotId: 'inactive-prod-spot',
        furnitureName: 'Hidden Sofa',
        x: 50,
        y: 50,
        product: String(inactiveProdId),
      })
    expect(inactiveRef.status).toBe(400)

    // Duplicate hotspotId in same section rejected
    const dupSpot = await request(app)
      .post(`/api/homepage/sections/${heroId}/hotspots`)
      .set('Cookie', adminCookie)
      .send({
        hotspotId: 'hero-sofa',
        furnitureName: 'Sofa Dup',
        x: 50,
        y: 50,
        destinationUrl: '/shop',
      })
    expect(dupSpot.status).toBe(409)

    // Valid add → update → soft delete
    const added = await request(app)
      .post(`/api/homepage/sections/${heroId}/hotspots`)
      .set('Cookie', adminCookie)
      .send({
        hotspotId: 'hero-coffee-table',
        furnitureName: 'Coffee Table',
        furnitureType: 'coffee-table',
        tagline: 'Small details. Beautiful living.',
        x: 80.5,
        y: 78.5,
        product: String(sofaId),
        destinationUrl: '/shop?q=coffee',
        displayOrder: 3,
      })
    expect(added.status).toBe(201)

    const updated = await request(app)
      .patch(`/api/homepage/sections/${heroId}/hotspots/hero-coffee-table`)
      .set('Cookie', adminCookie)
      .send({ x: 81.2, y: 79.0 })
    expect(updated.status).toBe(200)
    const updatedSpot = updated.body.data.section.hotspots.find(
      (h) => h.hotspotId === 'hero-coffee-table',
    )
    expect(updatedSpot.x).toBe(81.2)

    const deleted = await request(app)
      .delete(`/api/homepage/sections/${heroId}/hotspots/hero-coffee-table`)
      .set('Cookie', adminCookie)
    expect(deleted.status).toBe(200)
    const deletedSpot = deleted.body.data.section.hotspots.find(
      (h) => h.hotspotId === 'hero-coffee-table',
    )
    expect(deletedSpot.active).toBe(false)
  })
})
