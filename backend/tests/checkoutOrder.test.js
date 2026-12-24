import mongoose from 'mongoose'
import nodemailer from 'nodemailer'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'
process.env.RAZORPAY_KEY_ID = 'rzp_test_aureva_key_id'
process.env.RAZORPAY_KEY_SECRET = 'test_only_razorpay_secret_value_do_not_expose'
process.env.RAZORPAY_WEBHOOK_SECRET = 'test_only_webhook_secret_value'
process.env.ENABLE_COD = 'true'
process.env.FREE_SHIPPING_THRESHOLD = '50000'
process.env.STANDARD_SHIPPING_FEE = '1500'
process.env.EXPRESS_DELIVERY_SURCHARGE = '2500'
process.env.TAX_RATE_PERCENT = '18'
process.env.CURRENCY = 'INR'

const { default: app } = await import('../src/app.js')
const { env } = await import('../src/config/env.js')
const { default: Address } = await import('../src/models/Address.js')
const { default: Cart } = await import('../src/models/Cart.js')
const { default: CheckoutSession } = await import('../src/models/CheckoutSession.js')
const { default: Offer } = await import('../src/models/Offer.js')
const { default: Order } = await import('../src/models/Order.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: User } = await import('../src/models/User.js')
const { default: WebhookEvent } = await import('../src/models/WebhookEvent.js')
const { setRazorpayClientForTesting } = await import('../src/services/paymentService.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')
const {
  computeRazorpayPaymentSignature,
  computeWebhookSignature,
} = await import('../src/utils/paymentUtils.js')

function matches(doc, filter = {}) {
  for (const [key, condition] of Object.entries(filter)) {
    if (key === '$or') {
      if (!condition.some((clause) => matches(doc, clause))) return false
      continue
    }
    const parts = key.split('.')
    let val = doc
    for (const part of parts) {
      val = val?.[part]
    }
    if (
      condition &&
      typeof condition === 'object' &&
      !(condition instanceof mongoose.Types.ObjectId) &&
      !(condition instanceof Date) &&
      !Array.isArray(condition)
    ) {
      if ('$gte' in condition && Number(val) < Number(condition.$gte)) return false
      if ('$lte' in condition && Number(val) > Number(condition.$lte)) return false
      if ('$in' in condition) {
        const set = condition.$in.map(String)
        if (!set.includes(String(val))) return false
      }
      if ('$regex' in condition) {
        const regex = new RegExp(condition.$regex, condition.$options || '')
        if (!regex.test(String(val || ''))) return false
      }
      continue
    }
    if (String(val) !== String(condition)) return false
  }
  return true
}

function applyUpdate(doc, updateObj) {
  const next = { ...doc }
  if (updateObj.$set) {
    for (const [k, v] of Object.entries(updateObj.$set)) {
      if (k.includes('.')) {
        const [parent, child] = k.split('.')
        next[parent] = { ...(next[parent] || {}), [child]: v }
      } else {
        next[k] = v
      }
    }
  }
  if (updateObj.$inc) {
    for (const [k, v] of Object.entries(updateObj.$inc)) {
      next[k] = Number(next[k] || 0) + Number(v)
    }
  }
  if (updateObj.$push) {
    for (const [k, v] of Object.entries(updateObj.$push)) {
      next[k] = [...(next[k] || []), v]
    }
  }
  next.updatedAt = new Date()
  return next
}

describe('AUREVA Step 12 – Checkout, Razorpay Payment & Order APIs', () => {
  let users
  let addresses
  let products
  let carts
  let offers
  let sessions
  let orders
  let webhookEvents
  let userA
  let userB
  let adminUser
  let cookieA
  let cookieB
  let cookieAdmin
  let addrA
  let addrB
  let sofa
  let chair
  let validOffer
  let expiredOffer
  let mockRazorpay
  let rzpOrderCounter

  beforeEach(() => {
    vi.restoreAllMocks()

    env.checkout.enableCod = true
    env.checkout.freeShippingThreshold = 50000
    env.checkout.standardShippingFee = 1500
    env.checkout.expressDeliverySurcharge = 2500
    env.checkout.taxRatePercent = 18
    env.razorpay.keyId = 'rzp_test_aureva_key_id'
    env.razorpay.keySecret = 'test_only_razorpay_secret_value_do_not_expose'
    env.razorpay.webhookSecret = 'test_only_webhook_secret_value'
    env.smtp.host = ''
    env.smtp.user = ''
    env.smtp.pass = ''
    env.smtp.from = ''
    env.contactNotificationEmail = ''

    rzpOrderCounter = 1
    users = []
    addresses = []
    products = []
    carts = []
    offers = []
    sessions = []
    orders = []
    webhookEvents = []

    userA = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Ananya',
      lastName: 'Sharma',
      email: 'ananya@example.com',
      phone: '9876543210',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    userB = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Rohan',
      lastName: 'Kapoor',
      email: 'rohan@example.com',
      phone: '9876543211',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    adminUser = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Aureva',
      lastName: 'Admin',
      email: 'admin@aureva.test',
      phone: '9000000000',
      role: 'admin',
      isActive: true,
      tokenVersion: 0,
    }
    users.push(userA, userB, adminUser)

    cookieA = `aureva_token=${signAuthToken({ userId: userA._id, role: 'customer', tokenVersion: 0 })}`
    cookieB = `aureva_token=${signAuthToken({ userId: userB._id, role: 'customer', tokenVersion: 0 })}`
    cookieAdmin = `aureva_token=${signAuthToken({ userId: adminUser._id, role: 'admin', tokenVersion: 0 })}`

    addrA = {
      _id: new mongoose.Types.ObjectId(),
      user: userA._id,
      fullName: 'Ananya Sharma',
      phone: '9876543210',
      addressLine1: '12 Walnut Grove',
      addressLine2: 'Tower A',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
      country: 'India',
    }
    addrB = {
      _id: new mongoose.Types.ObjectId(),
      user: userB._id,
      fullName: 'Rohan Kapoor',
      phone: '9876543211',
      addressLine1: '55 Oak Street',
      addressLine2: '',
      city: 'Delhi',
      state: 'Delhi',
      postalCode: '110001',
      country: 'India',
    }
    addresses.push(addrA, addrB)

    const catLiving = new mongoose.Types.ObjectId()
    sofa = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Arlo Lounge Sofa',
      slug: 'arlo-lounge-sofa',
      sku: 'LIV-ARLO-001',
      price: 40000,
      compareAtPrice: 48000,
      stock: 5,
      thumbnail: 'https://example.com/sofa.jpg',
      images: ['https://example.com/sofa.jpg'],
      category: catLiving,
      material: 'Fabric',
      isActive: true,
    }
    chair = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Haven Accent Chair',
      slug: 'haven-accent-chair',
      sku: 'LIV-HAVEN-002',
      price: 15000,
      compareAtPrice: null,
      stock: 3,
      thumbnail: 'https://example.com/chair.jpg',
      images: ['https://example.com/chair.jpg'],
      category: catLiving,
      material: 'Solid Wood',
      isActive: true,
    }
    products.push(sofa, chair)

    validOffer = {
      _id: new mongoose.Types.ObjectId(),
      title: 'Living Room Privilege',
      slug: 'living-room-privilege',
      discountLabel: '10% OFF',
      discountType: 'percentage',
      discountValue: 10,
      maximumDiscount: 5000,
      minimumOrderAmount: 10000,
      applicableProducts: [sofa._id],
      applicableCategories: [],
      isActive: true,
      startDate: new Date(Date.now() - 86400000),
      endDate: new Date(Date.now() + 86400000 * 7),
    }
    expiredOffer = {
      _id: new mongoose.Types.ObjectId(),
      title: 'Expired Sale',
      slug: 'expired-sale',
      discountLabel: '20% OFF',
      discountType: 'percentage',
      discountValue: 20,
      maximumDiscount: null,
      minimumOrderAmount: 0,
      applicableProducts: [],
      applicableCategories: [],
      isActive: true,
      startDate: new Date(Date.now() - 86400000 * 14),
      endDate: new Date(Date.now() - 86400000 * 2),
    }
    offers.push(validOffer, expiredOffer)

    carts.push({
      _id: new mongoose.Types.ObjectId(),
      user: userA._id,
      items: [
        {
          _id: new mongoose.Types.ObjectId(),
          product: sofa._id,
          quantity: 1,
          selectedColor: 'Sand Beige',
          selectedMaterial: 'Boucle',
        },
        {
          _id: new mongoose.Types.ObjectId(),
          product: chair._id,
          quantity: 1,
          selectedColor: 'Walnut',
          selectedMaterial: 'Oak',
        },
      ],
    })

    // Mock Razorpay SDK client
    mockRazorpay = {
      orders: {
        create: vi.fn(async (params) => ({
          id: `order_mock_${rzpOrderCounter++}`,
          entity: 'order',
          amount: params.amount,
          currency: params.currency,
          receipt: params.receipt,
          status: 'created',
        })),
      },
      payments: {
        fetch: vi.fn(async (paymentId) => {
          const matchedSession = sessions[sessions.length - 1]
          return {
            id: paymentId,
            order_id: matchedSession?.razorpayOrderId,
            amount: matchedSession?.amountPaise,
            currency: matchedSession?.currency || 'INR',
            status: 'captured',
          }
        }),
      },
    }
    setRazorpayClientForTesting(mockRazorpay)

    // User mocks
    vi.spyOn(User, 'findById').mockImplementation((id) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        return Promise.resolve(users.find((u) => String(u._id) === String(id)) || null).then(
          resolve,
          reject,
        )
      },
    }))
    vi.spyOn(User, 'find').mockImplementation((filter) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        return Promise.resolve(users.filter((u) => matches(u, filter))).then(resolve, reject)
      },
    }))

    // Address mocks
    vi.spyOn(Address, 'findOne').mockImplementation(async (filter) => {
      return addresses.find((a) => matches(a, filter)) || null
    })

    // Offer mocks
    vi.spyOn(Offer, 'findById').mockImplementation(async (id) => {
      return offers.find((o) => String(o._id) === String(id)) || null
    })

    // Product mocks (atomic stock decrement/increment — mutate in place so refs stay live)
    vi.spyOn(Product, 'findOneAndUpdate').mockImplementation(async (filter, updateObj) => {
      const idx = products.findIndex((p) => {
        if (String(p._id) !== String(filter._id)) return false
        if (filter.isActive !== undefined && p.isActive !== filter.isActive) return false
        if (filter.stock?.$gte !== undefined && Number(p.stock) < Number(filter.stock.$gte)) {
          return false
        }
        return true
      })
      if (idx === -1) return null
      Object.assign(products[idx], applyUpdate(products[idx], updateObj))
      return products[idx]
    })

    // Cart mocks
    vi.spyOn(Cart, 'findOne').mockImplementation((filter) => ({
      populate() {
        return this
      },
      then(resolve, reject) {
        const raw = carts.find((c) => matches(c, filter))
        if (!raw) return Promise.resolve(null).then(resolve, reject)
        const populated = {
          ...raw,
          items: raw.items.map((item) => ({
            ...item,
            product:
              products.find((p) => String(p._id) === String(item.product)) || null,
          })),
        }
        return Promise.resolve(populated).then(resolve, reject)
      },
    }))
    vi.spyOn(Cart, 'findOneAndUpdate').mockImplementation(async (filter, updateObj) => {
      const idx = carts.findIndex((c) => matches(c, filter))
      if (idx === -1) return null
      carts[idx] = applyUpdate(carts[idx], updateObj)
      return carts[idx]
    })

    // CheckoutSession mocks
    vi.spyOn(CheckoutSession, 'create').mockImplementation(async (payload) => {
      const created = {
        ...payload,
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      sessions.push(created)
      return created
    })
    vi.spyOn(CheckoutSession, 'findOne').mockImplementation(async (filter) => {
      return sessions.find((s) => matches(s, filter)) || null
    })
    vi.spyOn(CheckoutSession, 'findOneAndUpdate').mockImplementation(async (filter, updateObj) => {
      const idx = sessions.findIndex((s) => matches(s, filter))
      if (idx === -1) return null
      sessions[idx] = applyUpdate(sessions[idx], updateObj)
      return sessions[idx]
    })

    // Order mocks (enforce real Mongoose contract: options arg requires array payload)
    vi.spyOn(Order, 'create').mockImplementation(async (payload, options) => {
      if (options !== undefined && !Array.isArray(payload)) {
        throw new Error('Mongoose requires docs array when options are passed to Model.create()')
      }
      const docs = Array.isArray(payload) ? payload : [payload]
      const createdDocs = docs.map((doc) => {
        const created = {
          ...doc,
          _id: new mongoose.Types.ObjectId(),
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        orders.push(created)
        return created
      })
      return Array.isArray(payload) ? createdDocs : createdDocs[0]
    })
    vi.spyOn(Order, 'findById').mockImplementation(async (id) => {
      return orders.find((o) => String(o._id) === String(id)) || null
    })
    vi.spyOn(Order, 'findOne').mockImplementation((filter) => {
      const populateFn = () => chain
      const resolveOrder = () => {
        const found = orders.find((o) => matches(o, filter)) || null
        if (!found) return null
        return {
          ...found,
          user: users.find((u) => String(u._id) === String(found.user)) || found.user,
        }
      }
      const chain = {
        populate: populateFn,
        then(resolve, reject) {
          return Promise.resolve(resolveOrder()).then(resolve, reject)
        },
      }
      // Make user stay ObjectId when not populated if callers check String(order.user)
      chain.populate = () => ({
        then(resolve, reject) {
          return Promise.resolve(resolveOrder()).then(resolve, reject)
        },
      })
      chain.then = (resolve, reject) => {
        return Promise.resolve(orders.find((o) => matches(o, filter)) || null).then(
          resolve,
          reject,
        )
      }
      return chain
    })
    vi.spyOn(Order, 'find').mockImplementation((filter) => {
      let skipN = 0
      let limitN = 50
      let populated = false
      const chain = {
        populate() {
          populated = true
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
          let result = orders
            .filter((o) => matches(o, filter))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(skipN, skipN + limitN)
          if (populated) {
            result = result.map((o) => ({
              ...o,
              user: users.find((u) => String(u._id) === String(o.user)) || o.user,
            }))
          }
          return Promise.resolve(result).then(resolve, reject)
        },
      }
      return chain
    })
    vi.spyOn(Order, 'countDocuments').mockImplementation(async (filter) => {
      return orders.filter((o) => matches(o, filter)).length
    })
    vi.spyOn(Order, 'findOneAndUpdate').mockImplementation(async (filter, updateObj) => {
      const idx = orders.findIndex((o) => matches(o, filter))
      if (idx === -1) return null
      orders[idx] = applyUpdate(orders[idx], updateObj)
      return orders[idx]
    })

    // WebhookEvent mocks
    vi.spyOn(WebhookEvent, 'findOne').mockImplementation(async (filter) => {
      return webhookEvents.find((e) => matches(e, filter)) || null
    })
    vi.spyOn(WebhookEvent, 'create').mockImplementation(async (payload) => {
      const created = { ...payload, _id: new mongoose.Types.ObjectId() }
      webhookEvents.push(created)
      return created
    })
  })

  it('rejects unauthenticated requests to checkout and order endpoints', async () => {
    expect((await request(app).post('/api/checkout/summary').send({ addressId: String(addrA._id) })).status).toBe(401)
    expect((await request(app).post('/api/checkout/create-payment-order').send({ addressId: String(addrA._id) })).status).toBe(401)
    expect((await request(app).get('/api/orders')).status).toBe(401)
    expect((await request(app).get('/api/admin/orders')).status).toBe(401)
  })

  it('computes authoritative checkout summary ignoring client-tampered totals and applying offer + shipping + tax', async () => {
    const res = await request(app)
      .post('/api/checkout/summary')
      .set('Cookie', cookieA)
      .send({
        addressId: String(addrA._id),
        offerId: String(validOffer._id),
        deliveryMethod: 'express',
        // Tampered values that MUST be ignored
        subtotal: 1,
        discountTotal: 99999,
        grandTotal: 1,
        price: 1,
      })

    expect(res.status).toBe(200)
    const { summary } = res.body.data
    // Sofa (40000) + Chair (15000) = 55000
    // 10% offer on Sofa only = 4000 -> taxableSubtotal = 51000 (>= 50000 free threshold)
    // Express surcharge = 2500
    // Tax 18% on 51000 = 9180
    // Grand total = 51000 + 2500 + 9180 = 62680
    expect(summary.pricing.subtotal).toBe(55000)
    expect(summary.pricing.discountTotal).toBe(4000)
    expect(summary.pricing.taxableSubtotal).toBe(51000)
    expect(summary.pricing.shippingCharge).toBe(2500)
    expect(summary.pricing.taxAmount).toBe(9180)
    expect(summary.pricing.grandTotal).toBe(62680)
    expect(summary.pricing.amountPaise).toBe(6268000)
    expect(summary.availablePaymentMethods).toEqual(['online', 'cod'])
  })

  it('rejects bad/cross-user address, empty cart, inactive product, insufficient stock, and expired offer', async () => {
    // Missing address
    expect((await request(app).post('/api/checkout/summary').set('Cookie', cookieA).send({})).status).toBe(400)
    // Cross-user address
    expect(
      (await request(app).post('/api/checkout/summary').set('Cookie', cookieA).send({ addressId: String(addrB._id) })).status,
    ).toBe(404)
    // Expired offer
    expect(
      (
        await request(app)
          .post('/api/checkout/summary')
          .set('Cookie', cookieA)
          .send({ addressId: String(addrA._id), offerId: String(expiredOffer._id) })
      ).status,
    ).toBe(400)

    // Insufficient stock
    chair.stock = 0
    expect(
      (await request(app).post('/api/checkout/summary').set('Cookie', cookieA).send({ addressId: String(addrA._id) })).status,
    ).toBe(400)

    // Inactive product
    chair.stock = 3
    chair.isActive = false
    expect(
      (await request(app).post('/api/checkout/summary').set('Cookie', cookieA).send({ addressId: String(addrA._id) })).status,
    ).toBe(400)

    // Empty cart
    carts[0].items = []
    expect(
      (await request(app).post('/api/checkout/summary').set('Cookie', cookieA).send({ addressId: String(addrA._id) })).status,
    ).toBe(400)
  })

  it('creates Razorpay payment order safely without exposing secret, decrementing stock, or clearing cart', async () => {
    const res = await request(app)
      .post('/api/checkout/create-payment-order')
      .set('Cookie', cookieA)
      .send({
        addressId: String(addrA._id),
        offerId: String(validOffer._id),
        deliveryMethod: 'standard',
      })

    expect(res.status).toBe(201)
    expect(res.body.data.razorpayOrderId).toBe('order_mock_1')
    expect(res.body.data.keyId).toBe('rzp_test_aureva_key_id')
    expect(JSON.stringify(res.body)).not.toContain('test_only_razorpay_secret_value_do_not_expose')
    expect(mockRazorpay.orders.create).toHaveBeenCalledTimes(1)
    expect(mockRazorpay.orders.create).toHaveBeenCalledWith(
      expect.objectContaining({
        amount: 6018000, // (51000 + 0 shipping + 9180 tax) * 100
        currency: 'INR',
      }),
    )

    // Stock, cart, and Order table remain completely untouched
    expect(sofa.stock).toBe(5)
    expect(chair.stock).toBe(3)
    expect(carts[0].items).toHaveLength(2)
    expect(orders).toHaveLength(0)
    expect(sessions).toHaveLength(1)
  })

  it('rejects invalid payment signature and preserves cart & stock', async () => {
    const init = await request(app)
      .post('/api/checkout/create-payment-order')
      .set('Cookie', cookieA)
      .send({ addressId: String(addrA._id) })

    const verify = await request(app)
      .post('/api/checkout/verify-payment')
      .set('Cookie', cookieA)
      .send({
        razorpayOrderId: init.body.data.razorpayOrderId,
        razorpayPaymentId: 'pay_mock_bad',
        razorpaySignature: '00'.repeat(32),
      })

    expect(verify.status).toBe(400)
    expect(orders).toHaveLength(0)
    expect(sofa.stock).toBe(5)
    expect(carts[0].items).toHaveLength(2)
  })

  it('verifies valid Razorpay signature, creates paid order, decrements stock, clears cart, and handles duplicate verify idempotently', async () => {
    const init = await request(app)
      .post('/api/checkout/create-payment-order')
      .set('Cookie', cookieA)
      .send({ addressId: String(addrA._id), offerId: String(validOffer._id) })

    const rzpOrderId = init.body.data.razorpayOrderId
    const rzpPaymentId = 'pay_mock_valid_1'
    const validSig = computeRazorpayPaymentSignature({
      orderId: rzpOrderId,
      paymentId: rzpPaymentId,
      secret: env.razorpay.keySecret,
    })

    // Cross-user attempt rejected cleanly
    const otherUserRes = await request(app)
      .post('/api/checkout/verify-payment')
      .set('Cookie', cookieB)
      .send({
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: rzpPaymentId,
        razorpaySignature: validSig,
      })
    expect(otherUserRes.status).toBe(404)

    // Valid verify succeeds
    const verify = await request(app)
      .post('/api/checkout/verify-payment')
      .set('Cookie', cookieA)
      .send({
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: rzpPaymentId,
        razorpaySignature: validSig,
        checkoutReference: init.body.data.checkoutReference,
      })

    expect(verify.status).toBe(201)
    expect(verify.body.data.order.paymentStatus).toBe('paid')
    expect(verify.body.data.order.orderStatus).toBe('confirmed')
    expect(verify.body.data.order.stockDecremented).toBe(true)
    expect(verify.body.data.alreadyProcessed).toBe(false)
    expect(sofa.stock).toBe(4)
    expect(chair.stock).toBe(2)
    expect(carts[0].items).toHaveLength(0)
    expect(orders).toHaveLength(1)

    // Duplicate replay is strictly idempotent
    const replay = await request(app)
      .post('/api/checkout/verify-payment')
      .set('Cookie', cookieA)
      .send({
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: rzpPaymentId,
        razorpaySignature: validSig,
      })
    expect(replay.status).toBe(200)
    expect(replay.body.data.alreadyProcessed).toBe(true)
    expect(replay.body.data.order.id).toBe(verify.body.data.order.id)
    expect(orders).toHaveLength(1)
    expect(sofa.stock).toBe(4)
  })

  it('rejects tampered gateway amount on verification', async () => {
    const init = await request(app)
      .post('/api/checkout/create-payment-order')
      .set('Cookie', cookieA)
      .send({ addressId: String(addrA._id) })

    const rzpOrderId = init.body.data.razorpayOrderId
    const rzpPaymentId = 'pay_tampered_amount'
    const validSig = computeRazorpayPaymentSignature({
      orderId: rzpOrderId,
      paymentId: rzpPaymentId,
      secret: env.razorpay.keySecret,
    })

    mockRazorpay.payments.fetch.mockResolvedValueOnce({
      id: rzpPaymentId,
      order_id: rzpOrderId,
      amount: 100, // Mismatched!
      currency: 'INR',
      status: 'captured',
    })

    const res = await request(app)
      .post('/api/checkout/verify-payment')
      .set('Cookie', cookieA)
      .send({
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: rzpPaymentId,
        razorpaySignature: validSig,
      })

    expect(res.status).toBe(400)
    expect(orders).toHaveLength(0)
    expect(carts[0].items).toHaveLength(2)
  })

  it('handles raw-body Razorpay webhook signature verification, duplicate events, and payment.failed', async () => {
    const init = await request(app)
      .post('/api/checkout/create-payment-order')
      .set('Cookie', cookieA)
      .send({ addressId: String(addrA._id) })

    const session = sessions[0]
    const capturedPayload = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_wh_001',
            order_id: session.razorpayOrderId,
            amount: session.amountPaise,
            currency: 'INR',
            status: 'captured',
          },
        },
      },
    })

    // Invalid webhook signature rejected
    const badWh = await request(app)
      .post('/api/webhooks/razorpay')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', 'deadbeef')
      .send(capturedPayload)
    expect(badWh.status).toBe(400)
    expect(orders).toHaveLength(0)

    // Valid webhook finalizes order
    const goodSig = computeWebhookSignature({
      rawBody: Buffer.from(capturedPayload, 'utf8'),
      secret: env.razorpay.webhookSecret,
    })
    const goodWh = await request(app)
      .post('/api/webhooks/razorpay')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', goodSig)
      .set('x-razorpay-event-id', 'evt_captured_1')
      .send(capturedPayload)
    expect(goodWh.status).toBe(200)
    expect(goodWh.body.data.duplicate).toBe(false)
    expect(orders).toHaveLength(1)
    expect(sofa.stock).toBe(4)

    // Duplicate webhook event is safely ignored
    const dupWh = await request(app)
      .post('/api/webhooks/razorpay')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', goodSig)
      .set('x-razorpay-event-id', 'evt_captured_1')
      .send(capturedPayload)
    expect(dupWh.status).toBe(200)
    expect(dupWh.body.data.duplicate).toBe(true)
    expect(orders).toHaveLength(1)
    expect(sofa.stock).toBe(4)

    // payment.failed webhook preserves cart & stock
    carts[0].items = [
      { _id: new mongoose.Types.ObjectId(), product: sofa._id, quantity: 1, selectedColor: '', selectedMaterial: '' },
    ]
    const init2 = await request(app)
      .post('/api/checkout/create-payment-order')
      .set('Cookie', cookieA)
      .send({ addressId: String(addrA._id) })

    const failedPayload = JSON.stringify({
      event: 'payment.failed',
      payload: {
        payment: {
          entity: {
            id: 'pay_wh_failed',
            order_id: init2.body.data.razorpayOrderId,
            error_description: 'Card declined',
          },
        },
      },
    })
    const failedSig = computeWebhookSignature({
      rawBody: Buffer.from(failedPayload, 'utf8'),
      secret: env.razorpay.webhookSecret,
    })
    const failWh = await request(app)
      .post('/api/webhooks/razorpay')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', failedSig)
      .set('x-razorpay-event-id', 'evt_failed_1')
      .send(failedPayload)
    expect(failWh.status).toBe(200)
    expect(sessions[1].status).toBe('failed')
    expect(carts[0].items).toHaveLength(1)
    expect(sofa.stock).toBe(4)
  })

  it('flags stock-conflict when stock sells out after payment instead of dropping a paid order', async () => {
    const init = await request(app)
      .post('/api/checkout/create-payment-order')
      .set('Cookie', cookieA)
      .send({ addressId: String(addrA._id) })

    // Simulate concurrent sell-out
    chair.stock = 0

    const rzpOrderId = init.body.data.razorpayOrderId
    const rzpPaymentId = 'pay_conflict_1'
    const validSig = computeRazorpayPaymentSignature({
      orderId: rzpOrderId,
      paymentId: rzpPaymentId,
      secret: env.razorpay.keySecret,
    })

    const res = await request(app)
      .post('/api/checkout/verify-payment')
      .set('Cookie', cookieA)
      .send({
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: rzpPaymentId,
        razorpaySignature: validSig,
      })

    expect(res.status).toBe(201)
    expect(res.body.data.stockConflict).toBe(true)
    expect(res.body.data.order.paymentStatus).toBe('paid')
    expect(res.body.data.order.orderStatus).toBe('pending')
    expect(res.body.data.order.stockDecremented).toBe(false)
    expect(res.body.data.order.paymentDetails.refundStatus).toBe('stock-conflict-review')
    // Earlier sofa decrement must have been rolled back
    expect(sofa.stock).toBe(5)
  })

  it('handles COD order creation when enabled and blocks it when disabled', async () => {
    env.checkout.enableCod = false
    const blocked = await request(app)
      .post('/api/checkout/place-order')
      .set('Cookie', cookieA)
      .send({ addressId: String(addrA._id) })
    expect(blocked.status).toBe(400)

    env.checkout.enableCod = true
    const cod = await request(app)
      .post('/api/checkout/place-order')
      .set('Cookie', cookieA)
      .send({ addressId: String(addrA._id) })
    expect(cod.status).toBe(201)
    expect(cod.body.data.order.paymentMethod).toBe('cod')
    expect(cod.body.data.order.paymentStatus).toBe('pending')
    expect(cod.body.data.order.orderStatus).toBe('confirmed')
    expect(sofa.stock).toBe(4)
    expect(chair.stock).toBe(2)
    expect(carts[0].items).toHaveLength(0)
  })

  it('supports user order history, cross-user isolation, cancellation, stock restore, and refund-pending workflow', async () => {
    const init = await request(app)
      .post('/api/checkout/create-payment-order')
      .set('Cookie', cookieA)
      .send({ addressId: String(addrA._id) })
    const rzpPaymentId = 'pay_cancel_1'
    const validSig = computeRazorpayPaymentSignature({
      orderId: init.body.data.razorpayOrderId,
      paymentId: rzpPaymentId,
      secret: env.razorpay.keySecret,
    })
    const verified = await request(app)
      .post('/api/checkout/verify-payment')
      .set('Cookie', cookieA)
      .send({
        razorpayOrderId: init.body.data.razorpayOrderId,
        razorpayPaymentId: rzpPaymentId,
        razorpaySignature: validSig,
      })

    const orderId = verified.body.data.order.id
    const orderNumber = verified.body.data.order.orderNumber

    // User A lists & fetches by ID and orderNumber
    expect(sofa.stock).toBe(4)
    expect(chair.stock).toBe(2)
    const list = await request(app).get('/api/orders?page=1&limit=5').set('Cookie', cookieA)
    expect(list.status).toBe(200)
    expect(list.body.data.orders).toHaveLength(1)
    expect(list.body.data.pagination.totalOrders).toBe(1)

    expect((await request(app).get(`/api/orders/${orderNumber}`).set('Cookie', cookieA)).status).toBe(200)

    // User B cannot view or cancel User A's order
    expect((await request(app).get(`/api/orders/${orderId}`).set('Cookie', cookieB)).status).toBe(404)
    expect((await request(app).post(`/api/orders/${orderId}/cancel`).set('Cookie', cookieB)).status).toBe(404)

    // User A cancels paid order -> restores stock & marks refund-pending
    const cancelled = await request(app)
      .post(`/api/orders/${orderId}/cancel`)
      .set('Cookie', cookieA)
      .send({ reason: 'Changed my mind' })
    expect(cancelled.status).toBe(200)
    expect(cancelled.body.data.order.orderStatus).toBe('cancelled')
    expect(cancelled.body.data.order.paymentStatus).toBe('refund-pending')
    expect(cancelled.body.data.order.stockDecremented).toBe(false)
    expect(sofa.stock).toBe(5)
    expect(chair.stock).toBe(3)

    // Re-cancelling fails cleanly
    expect(
      (await request(app).post(`/api/orders/${orderId}/cancel`).set('Cookie', cookieA)).status,
    ).toBe(400)
  })

  it('enforces admin RBAC, valid status transitions, statusHistory, and safe payment-status updates', async () => {
    // Non-admin blocked
    expect((await request(app).get('/api/admin/orders').set('Cookie', cookieA)).status).toBe(403)

    // Place a COD order
    const cod = await request(app)
      .post('/api/checkout/place-order')
      .set('Cookie', cookieA)
      .send({ addressId: String(addrA._id) })
    const orderId = cod.body.data.order.id

    // Admin list & search
    const adminList = await request(app)
      .get('/api/admin/orders?search=Ananya')
      .set('Cookie', cookieAdmin)
    expect(adminList.status).toBe(200)
    expect(adminList.body.data.orders).toHaveLength(1)
    expect(adminList.body.data.orders[0].customer.email).toBe('ananya@example.com')

    // Invalid status jump blocked
    const invalidJump = await request(app)
      .patch(`/api/admin/orders/${orderId}/status`)
      .set('Cookie', cookieAdmin)
      .send({ orderStatus: 'delivered' })
    expect(invalidJump.status).toBe(400)

    // Cannot mark undelivered COD order as paid
    expect(
      (
        await request(app)
          .patch(`/api/admin/orders/${orderId}/payment-status`)
          .set('Cookie', cookieAdmin)
          .send({ paymentStatus: 'paid' })
      ).status,
    ).toBe(400)

    // Valid progression: confirmed -> processing -> shipped -> delivered
    for (const nextStatus of ['processing', 'shipped', 'delivered']) {
      const step = await request(app)
        .patch(`/api/admin/orders/${orderId}/status`)
        .set('Cookie', cookieAdmin)
        .send({ orderStatus: nextStatus, note: `Moved to ${nextStatus}` })
      expect(step.status).toBe(200)
      expect(step.body.data.order.orderStatus).toBe(nextStatus)
    }

    // Cannot cancel delivered order
    expect(
      (await request(app).post(`/api/orders/${orderId}/cancel`).set('Cookie', cookieA)).status,
    ).toBe(400)

    // Delivered COD order can now be marked paid
    const paidCod = await request(app)
      .patch(`/api/admin/orders/${orderId}/payment-status`)
      .set('Cookie', cookieAdmin)
      .send({ paymentStatus: 'paid', note: 'Cash collected at delivery' })
    expect(paidCod.status).toBe(200)
    expect(paidCod.body.data.order.paymentStatus).toBe('paid')
    expect(paidCod.body.data.order.statusHistory.length).toBeGreaterThanOrEqual(5)

    // Admin CANNOT mark an unverified online order as paid
    const unverifiedOnline = await Order.create({
      orderNumber: 'AUR-UNVERIFIED-1',
      user: userA._id,
      items: [
        {
          product: sofa._id,
          productNameSnapshot: sofa.name,
          skuSnapshot: sofa.sku,
          unitPrice: sofa.price,
          quantity: 1,
          finalItemTotal: sofa.price,
        },
      ],
      shippingAddressSnapshot: addrA,
      billingAddressSnapshot: addrA,
      subtotal: sofa.price,
      grandTotal: sofa.price,
      paymentMethod: 'online',
      paymentStatus: 'pending',
      orderStatus: 'pending',
    })
    const blockedPaid = await request(app)
      .patch(`/api/admin/orders/${unverifiedOnline._id}/payment-status`)
      .set('Cookie', cookieAdmin)
      .send({ paymentStatus: 'paid' })
    expect(blockedPaid.status).toBe(400)
  })

  it('sends order confirmation email once on verified online payment and skips duplicates on retry', async () => {
    env.smtp.host = 'smtp.example.test'
    env.smtp.user = 'sender@aureva.test'
    env.smtp.pass = 'test-app-password'
    env.smtp.from = 'AUREVA <sender@aureva.test>'

    const sendMailSpy = vi.fn().mockResolvedValue({ messageId: 'msg-order-1' })
    vi.spyOn(nodemailer, 'createTransport').mockReturnValue({
      sendMail: sendMailSpy,
    })

    const createRes = await request(app)
      .post('/api/checkout/create-payment-order')
      .set('Cookie', cookieA)
      .send({ addressId: String(addrA._id) })
    expect(createRes.status).toBe(201)

    const { razorpayOrderId, checkoutReference, amount } = createRes.body.data
    const rzpPaymentId = 'pay_email_test_1'
    const validSig = computeRazorpayPaymentSignature({
      orderId: razorpayOrderId,
      paymentId: rzpPaymentId,
      secret: env.razorpay.keySecret,
    })

    mockRazorpay.payments.fetch.mockResolvedValue({
      id: rzpPaymentId,
      order_id: razorpayOrderId,
      amount,
      currency: 'INR',
      status: 'captured',
    })

    const verify1 = await request(app)
      .post('/api/checkout/verify-payment')
      .set('Cookie', cookieA)
      .send({
        razorpayOrderId,
        razorpayPaymentId: rzpPaymentId,
        razorpaySignature: validSig,
        checkoutReference,
      })
    expect(verify1.status).toBe(201)
    expect(sendMailSpy).toHaveBeenCalledTimes(1)
    expect(sendMailSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        from: env.smtp.from,
        to: userA.email,
        subject: expect.stringContaining(verify1.body.data.order.orderNumber),
        html: expect.stringContaining(verify1.body.data.order.orderNumber),
        text: expect.stringContaining(verify1.body.data.order.orderNumber),
      }),
    )

    // Idempotent duplicate verify MUST NOT send a second email
    const verify2 = await request(app)
      .post('/api/checkout/verify-payment')
      .set('Cookie', cookieA)
      .send({
        razorpayOrderId,
        razorpayPaymentId: rzpPaymentId,
        razorpaySignature: validSig,
        checkoutReference,
      })
    expect(verify2.status).toBe(200)
    expect(sendMailSpy).toHaveBeenCalledTimes(1)
  })
})
