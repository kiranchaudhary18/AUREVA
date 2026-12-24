import express from 'express'
import mongoose from 'mongoose'
import nodemailer from 'nodemailer'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'

const { default: app } = await import('../src/app.js')
const { env } = await import('../src/config/env.js')
const { createRateLimiter } = await import('../src/middleware/rateLimiter.js')
const { default: Contact } = await import('../src/models/Contact.js')
const { default: Newsletter } = await import('../src/models/Newsletter.js')
const { default: Order } = await import('../src/models/Order.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: Review } = await import('../src/models/Review.js')
const { default: User } = await import('../src/models/User.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')

describe('AUREVA Step 14 – Reviews, Contact & Newsletter APIs', () => {
  let users
  let products
  let orders
  let reviews
  let contacts
  let subscribers
  let buyer
  let nonBuyer
  let admin
  let cookieBuyer
  let cookieNonBuyer
  let cookieAdmin
  let sofa

  beforeEach(() => {
    vi.restoreAllMocks()

    env.smtp.host = ''
    env.smtp.user = ''
    env.smtp.pass = ''
    env.smtp.from = ''
    env.contactNotificationEmail = ''

    buyer = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Meera',
      lastName: 'Nair',
      email: 'meera@example.com',
      phone: '9876543210',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    nonBuyer = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Kabir',
      lastName: 'Verma',
      email: 'kabir@example.com',
      phone: '9876543211',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    admin = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Aureva',
      lastName: 'Admin',
      email: 'admin@aureva.test',
      phone: '9000000000',
      role: 'admin',
      isActive: true,
      tokenVersion: 0,
    }
    users = [buyer, nonBuyer, admin]

    cookieBuyer = `aureva_token=${signAuthToken({ userId: buyer._id, role: 'customer', tokenVersion: 0 })}`
    cookieNonBuyer = `aureva_token=${signAuthToken({ userId: nonBuyer._id, role: 'customer', tokenVersion: 0 })}`
    cookieAdmin = `aureva_token=${signAuthToken({ userId: admin._id, role: 'admin', tokenVersion: 0 })}`

    sofa = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Arlo Lounge Sofa',
      slug: 'arlo-lounge-sofa',
      sku: 'LIV-ARLO-001',
      isActive: true,
      averageRating: 0,
      reviewCount: 0,
    }
    products = [sofa]

    // Buyer has a PAID order containing sofa; nonBuyer has none
    orders = [
      {
        _id: new mongoose.Types.ObjectId(),
        user: buyer._id,
        paymentStatus: 'paid',
        orderStatus: 'confirmed',
        items: [{ product: sofa._id, quantity: 1 }],
      },
    ]

    reviews = []
    contacts = []
    subscribers = []

    // User mocks
    vi.spyOn(User, 'findById').mockImplementation((id) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        return Promise.resolve(
          users.find((u) => String(u._id) === String(id)) || null,
        ).then(resolve, reject)
      },
    }))

    // Product mocks
    vi.spyOn(Product, 'findOne').mockImplementation((filter) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const found = products.find(
          (p) =>
            String(p._id) === String(filter._id) &&
            (filter.isActive === undefined || p.isActive === filter.isActive),
        )
        return Promise.resolve(found || null).then(resolve, reject)
      },
    }))
    vi.spyOn(Product, 'findByIdAndUpdate').mockImplementation(async (id, updateObj) => {
      const target = products.find((p) => String(p._id) === String(id))
      if (!target) return null
      Object.assign(target, updateObj.$set || {})
      return target
    })

    // Order mocks for verified purchase check
    vi.spyOn(Order, 'findOne').mockImplementation((filter) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const found = orders.find((o) => {
          if (String(o.user) !== String(filter.user)) return false
          const hasProd = o.items.some(
            (item) => String(item.product) === String(filter['items.product']),
          )
          if (!hasProd) return false
          return o.paymentStatus === 'paid' || o.orderStatus === 'delivered'
        })
        return Promise.resolve(found || null).then(resolve, reject)
      },
    }))

    // Review mocks
    const populateReview = (doc) => {
      if (!doc) return null
      return {
        ...doc,
        user: users.find((u) => String(u._id) === String(doc.user)) || doc.user,
        product: products.find((p) => String(p._id) === String(doc.product)) || doc.product,
      }
    }
    const matchesReview = (doc, filter = {}) => {
      if (filter._id && String(doc._id) !== String(filter._id)) return false
      if (filter.user && String(doc.user) !== String(filter.user)) return false
      if (filter.product && String(doc.product) !== String(filter.product)) return false
      if (filter.status && doc.status !== filter.status) return false
      if (filter.isApproved !== undefined && Boolean(doc.isApproved) !== Boolean(filter.isApproved)) {
        return false
      }
      return true
    }

    vi.spyOn(Review, 'create').mockImplementation(async (payload) => {
      const created = {
        ...payload,
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(Date.now() + reviews.length * 1000),
        updatedAt: new Date(),
      }
      reviews.push(created)
      return created
    })
    vi.spyOn(Review, 'findById').mockImplementation(async (id) => {
      return reviews.find((r) => String(r._id) === String(id)) || null
    })
    vi.spyOn(Review, 'findOne').mockImplementation((filter) => {
      const chain = {
        select() {
          return chain
        },
        then(resolve, reject) {
          return Promise.resolve(reviews.find((r) => matchesReview(r, filter)) || null).then(
            resolve,
            reject,
          )
        },
      }
      return chain
    })
    vi.spyOn(Review, 'find').mockImplementation((filter) => {
      let sortObj = { createdAt: -1 }
      let skipN = 0
      let limitN = 50
      const chain = {
        populate() {
          return chain
        },
        sort(s) {
          sortObj = s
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
          const res = reviews
            .filter((r) => matchesReview(r, filter))
            .sort((a, b) => {
              if (sortObj.rating) {
                const diff = (a.rating - b.rating) * sortObj.rating
                if (diff !== 0) return diff
              }
              return new Date(b.createdAt) - new Date(a.createdAt)
            })
            .slice(skipN, skipN + limitN)
            .map(populateReview)
          return Promise.resolve(res).then(resolve, reject)
        },
      }
      return chain
    })
    vi.spyOn(Review, 'countDocuments').mockImplementation(async (filter) => {
      return reviews.filter((r) => matchesReview(r, filter)).length
    })
    vi.spyOn(Review, 'findOneAndUpdate').mockImplementation(async (filter, updateObj) => {
      const target = reviews.find((r) => matchesReview(r, filter))
      if (!target) return null
      Object.assign(target, updateObj.$set || {}, { updatedAt: new Date() })
      return target
    })
    vi.spyOn(Review, 'findByIdAndUpdate').mockImplementation((id, updateObj) => {
      const chain = {
        populate() {
          return chain
        },
        then(resolve, reject) {
          const target = reviews.find((r) => String(r._id) === String(id))
          if (!target) return Promise.resolve(null).then(resolve, reject)
          Object.assign(target, updateObj.$set || {}, { updatedAt: new Date() })
          return Promise.resolve(populateReview(target)).then(resolve, reject)
        },
      }
      return chain
    })
    vi.spyOn(Review, 'findOneAndDelete').mockImplementation(async (filter) => {
      const idx = reviews.findIndex((r) => matchesReview(r, filter))
      if (idx === -1) return null
      const [removed] = reviews.splice(idx, 1)
      return removed
    })
    vi.spyOn(Review, 'aggregate').mockImplementation(async (pipeline) => {
      const match = pipeline[0]?.$match || {}
      const groupId = pipeline[1]?.$group?._id
      const matched = reviews.filter((r) => matchesReview(r, match))
      if (groupId === null) {
        if (matched.length === 0) return []
        const sum = matched.reduce((s, r) => s + r.rating, 0)
        return [{ _id: null, averageRating: sum / matched.length, reviewCount: matched.length }]
      }
      const dist = new Map()
      for (const r of matched) {
        dist.set(r.rating, (dist.get(r.rating) || 0) + 1)
      }
      return Array.from(dist.entries()).map(([_id, count]) => ({ _id, count }))
    })

    // Contact mocks
    vi.spyOn(Contact, 'create').mockImplementation(async (payload) => {
      const created = {
        ...payload,
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(Date.now() + contacts.length * 1000),
        updatedAt: new Date(),
      }
      contacts.push(created)
      return created
    })
    vi.spyOn(Contact, 'find').mockImplementation((filter) => {
      let skipN = 0
      let limitN = 50
      const chain = {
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
          const res = contacts
            .filter(
              (c) =>
                (!filter.status || c.status === filter.status) &&
                (!filter.inquiryType || c.inquiryType === filter.inquiryType),
            )
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(skipN, skipN + limitN)
          return Promise.resolve(res).then(resolve, reject)
        },
      }
      return chain
    })
    vi.spyOn(Contact, 'countDocuments').mockImplementation(async (filter) => {
      return contacts.filter(
        (c) =>
          (!filter.status || c.status === filter.status) &&
          (!filter.inquiryType || c.inquiryType === filter.inquiryType),
      ).length
    })
    vi.spyOn(Contact, 'findById').mockImplementation(async (id) => {
      return contacts.find((c) => String(c._id) === String(id)) || null
    })
    vi.spyOn(Contact, 'findByIdAndUpdate').mockImplementation(async (id, updateObj) => {
      const target = contacts.find((c) => String(c._id) === String(id))
      if (!target) return null
      Object.assign(target, updateObj.$set || {}, { updatedAt: new Date() })
      return target
    })

    // Newsletter mocks
    vi.spyOn(Newsletter, 'findOne').mockImplementation(async (filter) => {
      return subscribers.find((s) => s.email === filter.email) || null
    })
    vi.spyOn(Newsletter, 'create').mockImplementation(async (payload) => {
      const created = {
        ...payload,
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      subscribers.push(created)
      return created
    })
    vi.spyOn(Newsletter, 'findOneAndUpdate').mockImplementation(async (filter, updateObj) => {
      const target = subscribers.find((s) => String(s._id) === String(filter._id))
      if (!target) return null
      Object.assign(target, updateObj.$set || {}, { updatedAt: new Date() })
      return target
    })
    vi.spyOn(Newsletter, 'find').mockImplementation((filter) => {
      let skipN = 0
      let limitN = 50
      const chain = {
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
          const res = subscribers
            .filter(
              (s) =>
                filter.isSubscribed === undefined ||
                s.isSubscribed === filter.isSubscribed,
            )
            .slice(skipN, skipN + limitN)
          return Promise.resolve(res).then(resolve, reject)
        },
      }
      return chain
    })
    vi.spyOn(Newsletter, 'countDocuments').mockImplementation(async (filter) => {
      return subscribers.filter(
        (s) =>
          filter.isSubscribed === undefined ||
          s.isSubscribed === filter.isSubscribed,
      ).length
    })
  })

  // ---------------- PART A: REVIEWS ----------------

  it('handles full review lifecycle: verified purchase, pending moderation, duplicate block, edit re-approval, delete & rating recalculation', async () => {
    // Unauthenticated review write blocked
    expect(
      (await request(app).post('/api/reviews').send({ productId: String(sofa._id), rating: 5, comment: 'Amazing sofa!' })).status,
    ).toBe(401)

    // Buyer submits review (attempts to spoof status/isApproved/isVerifiedPurchase)
    const r1 = await request(app)
      .post('/api/reviews')
      .set('Cookie', cookieBuyer)
      .send({
        productId: String(sofa._id),
        rating: 5,
        title: 'Timeless craftsmanship',
        comment: 'The bouclé upholstery feels wonderful and fits our space cleanly.',
        status: 'approved',
        isApproved: true,
        isVerifiedPurchase: false,
      })
    expect(r1.status).toBe(201)
    expect(r1.body.data.review.isVerifiedPurchase).toBe(true)
    expect(r1.body.data.review.status).toBe('pending')
    expect(r1.body.data.review.isApproved).toBe(false)

    // Duplicate review blocked
    const dup = await request(app)
      .post('/api/reviews')
      .set('Cookie', cookieBuyer)
      .send({
        productId: String(sofa._id),
        rating: 4,
        comment: 'Trying to submit a duplicate review for the same sofa.',
      })
    expect(dup.status).toBe(409)

    // Non-buyer submits review -> isVerifiedPurchase MUST be false
    const r2 = await request(app)
      .post('/api/reviews')
      .set('Cookie', cookieNonBuyer)
      .send({
        productId: String(sofa._id),
        rating: 3,
        title: 'Saw in person',
        comment: 'Clean silhouette and warm wood tone overall, quite refined.',
      })
    expect(r2.status).toBe(201)
    expect(r2.body.data.review.isVerifiedPurchase).toBe(false)

    // Public list & summary show ZERO unapproved reviews
    const pubBefore = await request(app).get(`/api/reviews/product/${sofa._id}`)
    expect(pubBefore.status).toBe(200)
    expect(pubBefore.body.data.reviews).toEqual([])
    const summaryBefore = await request(app).get(`/api/reviews/product/${sofa._id}/summary`)
    expect(summaryBefore.body.data.summary.averageRating).toBe(0)
    expect(summaryBefore.body.data.summary.totalReviews).toBe(0)

    // Non-admin cannot moderate
    expect((await request(app).get('/api/admin/reviews').set('Cookie', cookieBuyer)).status).toBe(403)
    expect(
      (
        await request(app)
          .patch(`/api/admin/reviews/${r1.body.data.review.id}/status`)
          .set('Cookie', cookieBuyer)
          .send({ status: 'approved' })
      ).status,
    ).toBe(403)

    // Admin approves both reviews -> rating recalculates to (5 + 3) / 2 = 4.0
    const mod1 = await request(app)
      .patch(`/api/admin/reviews/${r1.body.data.review.id}/status`)
      .set('Cookie', cookieAdmin)
      .send({ status: 'approved', note: 'Verified' })
    expect(mod1.status).toBe(200)
    expect(mod1.body.data.productRating).toEqual({ averageRating: 5, reviewCount: 1 })

    const mod2 = await request(app)
      .patch(`/api/admin/reviews/${r2.body.data.review.id}/status`)
      .set('Cookie', cookieAdmin)
      .send({ status: 'approved' })
    expect(mod2.status).toBe(200)
    expect(mod2.body.data.productRating).toEqual({ averageRating: 4, reviewCount: 2 })
    expect(sofa.averageRating).toBe(4)
    expect(sofa.reviewCount).toBe(2)

    // Public reviews show anonymized display names and NO email/phone
    const pubSorted = await request(app).get(`/api/reviews/product/${sofa._id}?sort=lowest-rating`)
    expect(pubSorted.body.data.reviews).toHaveLength(2)
    expect(pubSorted.body.data.reviews[0].rating).toBe(3)
    expect(pubSorted.body.data.reviews[0].reviewerName).toBe('Kabir V.')
    expect(JSON.stringify(pubSorted.body)).not.toContain('meera@example.com')

    // Summary distribution verified
    const summaryAfter = await request(app).get(`/api/reviews/product/${sofa._id}/summary`)
    expect(summaryAfter.body.data.summary).toEqual({
      productId: String(sofa._id),
      averageRating: 4,
      totalReviews: 2,
      distribution: { 1: 0, 2: 0, 3: 1, 4: 0, 5: 1 },
    })

    // Non-owner cannot edit buyer's review
    expect(
      (
        await request(app)
          .patch(`/api/reviews/${r1.body.data.review.id}`)
          .set('Cookie', cookieNonBuyer)
          .send({ rating: 1 })
      ).status,
    ).toBe(404)

    // Buyer edits approved review -> returns to pending & rating recalculates to 3.0!
    const edited = await request(app)
      .patch(`/api/reviews/${r1.body.data.review.id}`)
      .set('Cookie', cookieBuyer)
      .send({ rating: 4, comment: 'Updated review after a full month of daily use.' })
    expect(edited.status).toBe(200)
    expect(edited.body.data.review.status).toBe('pending')
    expect(edited.body.data.review.isApproved).toBe(false)
    expect(sofa.averageRating).toBe(3)
    expect(sofa.reviewCount).toBe(1)

    // Owner deletes approved review r2 -> rating recalculates to 0
    const deleted = await request(app)
      .delete(`/api/reviews/${r2.body.data.review.id}`)
      .set('Cookie', cookieNonBuyer)
    expect(deleted.status).toBe(200)
    expect(sofa.averageRating).toBe(0)
    expect(sofa.reviewCount).toBe(0)
  })

  // ---------------- PART B: CONTACT ----------------

  it('saves valid contact submission, tolerates email transport failure, rejects spam/invalid data, and enforces admin workflow', async () => {
    // Configure SMTP & simulate email failure -> contact MUST still succeed!
    env.smtp.host = 'smtp.example.test'
    env.smtp.user = 'u'
    env.smtp.pass = 'p'
    env.smtp.from = 'noreply@aureva.test'
    env.contactNotificationEmail = 'hello@aureva.test'
    vi.spyOn(nodemailer, 'createTransport').mockReturnValue({
      sendMail: vi.fn().mockRejectedValue(new Error('SMTP down')),
    })

    const created = await request(app).post('/api/contact').send({
      fullName: 'Ananya Deshmukh',
      email: 'ANANYA@example.com',
      phone: '+91 98765 43210',
      subject: 'Sofa fabric swatch request',
      inquiryType: 'Design Consultation',
      message: 'Could you share warm cream bouclé swatch options for our living room?',
    })
    expect(created.status).toBe(201)
    expect(created.body.data.status).toBe('pending')
    expect(contacts).toHaveLength(1)
    expect(contacts[0].email).toBe('ananya@example.com')

    // Invalid email & short message rejected
    expect((await request(app).post('/api/contact').send({ fullName: 'A', email: 'bad', subject: 'Hi', message: 'Short' })).status).toBe(400)

    // Honeypot spam rejected
    const spam = await request(app).post('/api/contact').send({
      fullName: 'Bot User',
      email: 'bot@spam.test',
      subject: 'Cheap links',
      message: 'Automated spam message attempting to bypass validation.',
      website: 'https://spam-site.test',
    })
    expect(spam.status).toBe(400)
    expect(contacts).toHaveLength(1)

    // Admin RBAC
    expect((await request(app).get('/api/admin/contact')).status).toBe(401)
    expect((await request(app).get('/api/admin/contact').set('Cookie', cookieBuyer)).status).toBe(403)

    // Admin list & filter
    const list = await request(app)
      .get('/api/admin/contact?status=pending&inquiryType=Design%20Consultation')
      .set('Cookie', cookieAdmin)
    expect(list.status).toBe(200)
    expect(list.body.data.messages).toHaveLength(1)
    const msgId = list.body.data.messages[0].id

    // Admin status transitions
    const inProg = await request(app)
      .patch(`/api/admin/contact/${msgId}/status`)
      .set('Cookie', cookieAdmin)
      .send({ status: 'in-progress', note: 'Assigned to design team' })
    expect(inProg.status).toBe(200)
    expect(inProg.body.data.contact.status).toBe('in-progress')

    const resolved = await request(app)
      .patch(`/api/admin/contact/${msgId}/status`)
      .set('Cookie', cookieAdmin)
      .send({ status: 'resolved', note: 'Swatches sent' })
    expect(resolved.status).toBe(200)
    expect(resolved.body.data.contact.status).toBe('resolved')
    expect(resolved.body.data.contact.resolvedAt).toBeTruthy()
  })

  it('enforces HTTP 429 rate limiting on public submission limiter', async () => {
    const miniApp = express()
    miniApp.post(
      '/test-submit',
      createRateLimiter({
        windowMs: 60 * 1000,
        limit: 2,
        message: 'Too many requests',
        skipInTest: false,
      }),
      (_req, res) => res.json({ success: true }),
    )

    expect((await request(miniApp).post('/test-submit')).status).toBe(200)
    expect((await request(miniApp).post('/test-submit')).status).toBe(200)
    expect((await request(miniApp).post('/test-submit')).status).toBe(429)
  })

  // ---------------- PART C: NEWSLETTER ----------------

  it('supports generic subscribe, duplicate prevention, unsubscribe, resubscribe, stats & admin-only access', async () => {
    // Subscribe new email
    const sub1 = await request(app)
      .post('/api/newsletter/subscribe')
      .send({ email: '  USER@Example.com ' })
    expect(sub1.status).toBe(200)
    expect(subscribers).toHaveLength(1)
    expect(subscribers[0].email).toBe('user@example.com')
    expect(subscribers[0].isSubscribed).toBe(true)

    // Duplicate subscribe returns identical generic message without creating a duplicate row
    const subDup = await request(app)
      .post('/api/newsletter/subscribe')
      .send({ email: 'user@example.com' })
    expect(subDup.status).toBe(200)
    expect(subDup.body.message).toBe(sub1.body.message)
    expect(subscribers).toHaveLength(1)

    // Invalid email rejected
    expect((await request(app).post('/api/newsletter/subscribe').send({ email: 'not-an-email' })).status).toBe(400)

    // Unsubscribe marks inactive & returns generic message (same as unknown email)
    const unsub = await request(app)
      .post('/api/newsletter/unsubscribe')
      .send({ email: 'user@example.com' })
    const unsubUnknown = await request(app)
      .post('/api/newsletter/unsubscribe')
      .send({ email: 'nobody@example.com' })
    expect(unsub.status).toBe(200)
    expect(unsub.body.message).toBe(unsubUnknown.body.message)
    expect(subscribers[0].isSubscribed).toBe(false)
    expect(subscribers[0].unsubscribedAt).toBeTruthy()

    // Check admin stats before resubscribe
    expect((await request(app).get('/api/admin/newsletter')).status).toBe(401)
    expect((await request(app).get('/api/admin/newsletter').set('Cookie', cookieBuyer)).status).toBe(403)
    expect((await request(app).get('/api/admin/newsletter/stats').set('Cookie', cookieBuyer)).status).toBe(403)

    const statsBefore = await request(app).get('/api/admin/newsletter/stats').set('Cookie', cookieAdmin)
    expect(statsBefore.status).toBe(200)
    expect(statsBefore.body.data.stats).toEqual({
      totalSubscribers: 1,
      activeSubscribers: 0,
      unsubscribedCount: 1,
    })

    // Resubscribe reactivates existing row
    const resub = await request(app)
      .post('/api/newsletter/subscribe')
      .send({ email: 'user@example.com' })
    expect(resub.status).toBe(200)
    expect(subscribers).toHaveLength(1)
    expect(subscribers[0].isSubscribed).toBe(true)
    expect(subscribers[0].unsubscribedAt).toBeNull()

    const adminList = await request(app).get('/api/admin/newsletter?status=active').set('Cookie', cookieAdmin)
    expect(adminList.status).toBe(200)
    expect(adminList.body.data.subscribers).toHaveLength(1)
  })
})
