import mongoose from 'mongoose'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'

const { default: app } = await import('../src/app.js')
const { default: Cart } = await import('../src/models/Cart.js')
const { default: Offer } = await import('../src/models/Offer.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: User } = await import('../src/models/User.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')

describe('AUREVA Shopping Cart Management APIs', () => {
  let products
  let offers
  let carts
  let userA
  let userB
  let cookieA
  let cookieB
  let sofaId
  let tableId
  let inactiveProdId
  let livingCatId

  beforeEach(() => {
    vi.restoreAllMocks()

    livingCatId = new mongoose.Types.ObjectId()
    sofaId = new mongoose.Types.ObjectId()
    tableId = new mongoose.Types.ObjectId()
    inactiveProdId = new mongoose.Types.ObjectId()

    products = [
      {
        _id: sofaId,
        name: 'Arlo Lounge Sofa',
        slug: 'arlo-lounge-sofa',
        sku: 'LIV-ARLO-001',
        price: 48999,
        compareAtPrice: 56999,
        stock: 5,
        thumbnail: '/img/arlo.jpg',
        images: ['/img/arlo.jpg'],
        category: livingCatId,
        subcategory: null,
        material: 'Fabric',
        availableColors: [
          { name: 'Beige', hex: '#E4D5C2' },
          { name: 'Brown', hex: '#684B38' },
        ],
        isActive: true,
      },
      {
        _id: tableId,
        name: 'Nordic Oak Coffee Table',
        slug: 'nordic-oak-coffee-table',
        sku: 'LIV-NORD-002',
        price: 12499,
        compareAtPrice: null,
        stock: 3,
        thumbnail: '/img/nordic.jpg',
        images: ['/img/nordic.jpg'],
        category: livingCatId,
        subcategory: null,
        material: 'Solid Wood',
        availableColors: [{ name: 'Natural Wood', hex: '#A47C59' }],
        isActive: true,
      },
      {
        _id: inactiveProdId,
        name: 'Archived Chair',
        slug: 'archived-chair',
        sku: 'LIV-OFF-999',
        price: 15000,
        stock: 10,
        thumbnail: '',
        images: [],
        category: livingCatId,
        availableColors: [],
        isActive: false,
      },
    ]

    offers = [
      {
        _id: new mongoose.Types.ObjectId(),
        title: 'Living Room Refresh',
        slug: 'living-room-refresh',
        discountLabel: 'Up to 25% OFF',
        discountType: 'percentage',
        discountValue: 10,
        maximumDiscount: 6000,
        minimumOrderAmount: 20000,
        applicableProducts: [sofaId],
        applicableCategories: [],
        startDate: new Date('2026-01-01'),
        endDate: new Date('2027-12-31'),
        isActive: true,
        priority: 1,
      },
    ]

    carts = new Map()

    userA = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Aditi',
      lastName: 'Roy',
      email: 'aditi@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    userB = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Rohan',
      lastName: 'Das',
      email: 'rohan@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }

    cookieA = `aureva_token=${signAuthToken({ userId: userA._id, role: 'customer', tokenVersion: 0 })}`
    cookieB = `aureva_token=${signAuthToken({ userId: userB._id, role: 'customer', tokenVersion: 0 })}`

    const makeCartDoc = (raw) => {
      const doc = {
        _id: raw._id || new mongoose.Types.ObjectId(),
        user: raw.user,
        items: (raw.items || []).map((i) => ({ ...i })),
        updatedAt: raw.updatedAt || new Date(),
      }
      Object.defineProperty(doc, 'save', {
        enumerable: false,
        value: async () => {
          doc.items = doc.items.map((item) => ({
            ...item,
            _id: item._id || new mongoose.Types.ObjectId(),
          }))
          doc.updatedAt = new Date()
          carts.set(String(doc.user), {
            _id: doc._id,
            user: doc.user,
            items: doc.items.map((i) => ({ ...i })),
            updatedAt: doc.updatedAt,
          })
          return doc
        },
      })
      return doc
    }

    const populateCart = (raw) => {
      if (!raw) return null
      return {
        ...raw,
        items: (raw.items || []).map((item) => ({
          ...item,
          product:
            products.find((p) => String(p._id) === String(item.product)) || null,
        })),
      }
    }

    vi.spyOn(User, 'findById').mockImplementation((id) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const match =
          String(id) === String(userA._id)
            ? userA
            : String(id) === String(userB._id)
              ? userB
              : null
        return Promise.resolve(match).then(resolve, reject)
      },
    }))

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

    vi.spyOn(Offer, 'find').mockImplementation(() => ({
      sort() {
        return Promise.resolve(offers)
      },
    }))

    vi.spyOn(Cart, 'findOne').mockImplementation((filter) => {
      const state = { populate: false }
      const chain = {
        populate() {
          state.populate = true
          return chain
        },
        then(resolve, reject) {
          const raw = carts.get(String(filter.user)) || null
          if (!raw) return Promise.resolve(null).then(resolve, reject)
          return Promise.resolve(
            state.populate ? populateCart(raw) : makeCartDoc(raw),
          ).then(resolve, reject)
        },
      }
      return chain
    })

    // Intercept Cart prototype save for newly instantiated carts (`new Cart(...)`)
    vi.spyOn(Cart.prototype, 'save').mockImplementation(async function saveMock() {
      const plainItems = (this.items || []).map((item) => {
        const raw = typeof item.toObject === 'function' ? item.toObject() : item
        return {
          _id: raw._id || new mongoose.Types.ObjectId(),
          product: raw.product,
          quantity: raw.quantity,
          selectedColor: raw.selectedColor || '',
          selectedMaterial: raw.selectedMaterial || '',
        }
      })
      this.updatedAt = new Date()
      carts.set(String(this.user), {
        _id: this._id,
        user: this.user,
        items: plainItems,
        updatedAt: this.updatedAt,
      })
      return this
    })
  })

  it('rejects unauthenticated requests to all cart routes with 401', async () => {
    expect((await request(app).get('/api/cart')).status).toBe(401)
    expect((await request(app).post('/api/cart/items').send({ productId: String(sofaId) })).status).toBe(401)
    expect((await request(app).delete('/api/cart')).status).toBe(401)
  })

  it('returns empty cart initially', async () => {
    const res = await request(app).get('/api/cart').set('Cookie', cookieA)
    expect(res.status).toBe(200)
    expect(res.body.data.cart.items).toEqual([])
    expect(res.body.data.cart.summary.cartSubtotal).toBe(0)
    expect(res.body.data.cart.summary.totalQuantity).toBe(0)
  })

  it('adds product, ignores client-submitted price, merges identical variant, keeps different variant separate', async () => {
    // First add (attempts fake price: 1)
    const first = await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({
        productId: String(sofaId),
        quantity: 1,
        selectedColor: 'beige',
        selectedMaterial: 'Fabric',
        price: 1,
      })
    expect(first.status).toBe(200)
    expect(first.body.data.cart.items).toHaveLength(1)
    expect(first.body.data.cart.items[0].unitPrice).toBe(48999)
    expect(first.body.data.cart.items[0].selectedColor).toBe('Beige')

    // Same product + same variant merges quantity
    const merged = await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({
        productId: String(sofaId),
        quantity: 2,
        selectedColor: 'Beige',
        selectedMaterial: 'fabric',
      })
    expect(merged.status).toBe(200)
    expect(merged.body.data.cart.items).toHaveLength(1)
    expect(merged.body.data.cart.items[0].quantity).toBe(3)
    expect(merged.body.data.cart.summary.cartSubtotal).toBe(48999 * 3)

    // Eligible offers preview surfaced without auto-deducting!
    expect(merged.body.data.cart.eligibleOffers).toHaveLength(1)
    expect(merged.body.data.cart.summary.appliedOfferDiscount).toBe(0)

    // Same product + different color creates separate line item
    const diffVariant = await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({
        productId: String(sofaId),
        quantity: 1,
        selectedColor: 'Brown',
        selectedMaterial: 'Fabric',
      })
    expect(diffVariant.status).toBe(200)
    expect(diffVariant.body.data.cart.items).toHaveLength(2)
    expect(diffVariant.body.data.cart.summary.totalQuantity).toBe(4)
  })

  it('validates stock limits, inactive products, invalid colors, and invalid ObjectIds', async () => {
    const badId = await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({ productId: 'not-an-id', quantity: 1 })
    expect(badId.status).toBe(400)

    const inactive = await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({ productId: String(inactiveProdId), quantity: 1 })
    expect(inactive.status).toBe(404)

    const badColor = await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({ productId: String(sofaId), quantity: 1, selectedColor: 'Purple' })
    expect(badColor.status).toBe(400)

    const tooMany = await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({ productId: String(tableId), quantity: 10 })
    expect(tooMany.status).toBe(400)
  })

  it('updates item quantity, removes item, clears cart, and prevents cross-user access', async () => {
    const added = await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({ productId: String(tableId), quantity: 1 })
    const itemId = added.body.data.cart.items[0].itemId

    // User B cannot update or remove User A's cart item
    expect(
      (
        await request(app)
          .patch(`/api/cart/items/${itemId}`)
          .set('Cookie', cookieB)
          .send({ quantity: 2 })
      ).status,
    ).toBe(404)
    expect(
      (
        await request(app)
          .delete(`/api/cart/items/${itemId}`)
          .set('Cookie', cookieB)
      ).status,
    ).toBe(404)

    // Valid update
    const updated = await request(app)
      .patch(`/api/cart/items/${itemId}`)
      .set('Cookie', cookieA)
      .send({ quantity: 2 })
    expect(updated.status).toBe(200)
    expect(updated.body.data.cart.summary.cartSubtotal).toBe(12499 * 2)

    // Exceeds stock (3 available)
    const overStock = await request(app)
      .patch(`/api/cart/items/${itemId}`)
      .set('Cookie', cookieA)
      .send({ quantity: 5 })
    expect(overStock.status).toBe(400)

    // Remove item
    const removed = await request(app)
      .delete(`/api/cart/items/${itemId}`)
      .set('Cookie', cookieA)
    expect(removed.status).toBe(200)
    expect(removed.body.data.cart.items).toHaveLength(0)

    // Re-add then clear cart
    await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({ productId: String(tableId), quantity: 1 })
    const cleared = await request(app).delete('/api/cart').set('Cookie', cookieA)
    expect(cleared.status).toBe(200)
    expect(cleared.body.data.cart.items).toHaveLength(0)
    expect(cleared.body.data.cart.summary.cartSubtotal).toBe(0)
  })

  it('recalculates cart totals dynamically after database product price changes', async () => {
    await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({ productId: String(tableId), quantity: 2 })

    // Simulate price change directly in MongoDB Product record
    products[1].price = 15000

    const refetched = await request(app).get('/api/cart').set('Cookie', cookieA)
    expect(refetched.status).toBe(200)
    expect(refetched.body.data.cart.items[0].unitPrice).toBe(15000)
    expect(refetched.body.data.cart.summary.cartSubtotal).toBe(30000)
  })
})
