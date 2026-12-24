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
const { default: Wishlist } = await import('../src/models/Wishlist.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')

describe('AUREVA Wishlist Management APIs', () => {
  let categories
  let products
  let wishlists
  let carts
  let userA
  let userB
  let cookieA
  let cookieB
  let sofaId
  let outOfStockId
  let inactiveProdId

  beforeEach(() => {
    vi.restoreAllMocks()

    const livingCatId = new mongoose.Types.ObjectId()
    sofaId = new mongoose.Types.ObjectId()
    outOfStockId = new mongoose.Types.ObjectId()
    inactiveProdId = new mongoose.Types.ObjectId()

    categories = [{ _id: livingCatId, name: 'Living Room', slug: 'living-room' }]

    products = [
      {
        _id: sofaId,
        name: 'Arlo Lounge Sofa',
        slug: 'arlo-lounge-sofa',
        sku: 'LIV-ARLO-001',
        thumbnail: '/img/arlo.jpg',
        images: ['/img/arlo.jpg'],
        price: 48999,
        compareAtPrice: 56999,
        category: livingCatId,
        stock: 5,
        availableColors: [{ name: 'Beige', hex: '#E4D5C2' }],
        material: 'Fabric',
        isFeatured: true,
        isNewArrival: false,
        isActive: true,
      },
      {
        _id: outOfStockId,
        name: 'Haven Accent Chair',
        slug: 'haven-accent-chair',
        sku: 'LIV-HAVE-002',
        thumbnail: '/img/haven.jpg',
        images: ['/img/haven.jpg'],
        price: 18999,
        compareAtPrice: null,
        category: livingCatId,
        stock: 0,
        availableColors: [{ name: 'Brown', hex: '#684B38' }],
        material: 'Solid Wood',
        isFeatured: false,
        isNewArrival: true,
        isActive: true,
      },
      {
        _id: inactiveProdId,
        name: 'Archived Sofa',
        slug: 'archived-sofa',
        sku: 'LIV-OFF-999',
        thumbnail: '',
        images: [],
        price: 15000,
        category: livingCatId,
        stock: 10,
        availableColors: [],
        isActive: false,
      },
    ]

    wishlists = new Map()
    carts = new Map()

    userA = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Asha',
      lastName: 'Rao',
      email: 'asha@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    userB = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Vikram',
      lastName: 'Sen',
      email: 'vikram@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }

    cookieA = `aureva_token=${signAuthToken({ userId: userA._id, role: 'customer', tokenVersion: 0 })}`
    cookieB = `aureva_token=${signAuthToken({ userId: userB._id, role: 'customer', tokenVersion: 0 })}`

    const populateWishlist = (raw) => {
      if (!raw) return null
      return {
        ...raw,
        products: (raw.products || []).map((id) => {
          const prod = products.find((p) => String(p._id) === String(id))
          if (!prod) return null
          return {
            ...prod,
            category: categories.find((c) => String(c._id) === String(prod.category)) || prod.category,
          }
        }),
      }
    }

    const populateCart = (raw) => {
      if (!raw) return null
      return {
        ...raw,
        items: (raw.items || []).map((item) => ({
          ...item,
          product: products.find((p) => String(p._id) === String(item.product)) || null,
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
        return Promise.resolve([])
      },
    }))

    const makeWishlistDoc = (raw) => {
      const doc = {
        _id: raw._id,
        user: raw.user,
        products: [...raw.products],
        createdAt: raw.createdAt || new Date(),
        updatedAt: raw.updatedAt || new Date(),
      }
      Object.defineProperty(doc, 'save', {
        enumerable: false,
        value: async () => {
          doc.updatedAt = new Date()
          wishlists.set(String(doc.user), {
            _id: doc._id,
            user: doc.user,
            products: [...doc.products],
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
          })
          return doc
        },
      })
      return doc
    }

    vi.spyOn(Wishlist, 'findOne').mockImplementation((filter) => {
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
          const raw = wishlists.get(String(filter.user)) || null
          if (!raw) return Promise.resolve(null).then(resolve, reject)
          return Promise.resolve(
            state.populate ? populateWishlist(raw) : makeWishlistDoc(raw),
          ).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Wishlist.prototype, 'save').mockImplementation(async function saveMock() {
      const now = new Date()
      wishlists.set(String(this.user), {
        _id: this._id,
        user: this.user,
        products: [...(this.products || [])],
        createdAt: this.createdAt || now,
        updatedAt: now,
      })
      return this
    })

    const makeCartDoc = (raw) => {
      const doc = {
        _id: raw._id,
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

  it('rejects unauthenticated requests to all wishlist endpoints with 401', async () => {
    expect((await request(app).get('/api/wishlist')).status).toBe(401)
    expect((await request(app).post('/api/wishlist/items').send({ productId: String(sofaId) })).status).toBe(401)
    expect((await request(app).get(`/api/wishlist/check/${sofaId}`)).status).toBe(401)
    expect((await request(app).delete('/api/wishlist')).status).toBe(401)
  })

  it('fetches empty wishlist, adds active product, prevents duplicates, and checks status', async () => {
    const empty = await request(app).get('/api/wishlist').set('Cookie', cookieA)
    expect(empty.status).toBe(200)
    expect(empty.body.data.wishlist.items).toEqual([])

    const checkBefore = await request(app)
      .get(`/api/wishlist/check/${sofaId}`)
      .set('Cookie', cookieA)
    expect(checkBefore.body.data.isWishlisted).toBe(false)

    const added = await request(app)
      .post('/api/wishlist/items')
      .set('Cookie', cookieA)
      .send({ productId: String(sofaId) })
    expect(added.status).toBe(201)
    expect(added.body.data.wishlist.itemCount).toBe(1)
    expect(added.body.data.wishlist.items[0].category.slug).toBe('living-room')

    const dup = await request(app)
      .post('/api/wishlist/items')
      .set('Cookie', cookieA)
      .send({ productId: String(sofaId) })
    expect(dup.status).toBe(409)

    const checkAfter = await request(app)
      .get(`/api/wishlist/check/${sofaId}`)
      .set('Cookie', cookieA)
    expect(checkAfter.body.data.isWishlisted).toBe(true)
  })

  it('rejects inactive products, invalid product IDs, and isolates users', async () => {
    expect(
      (
        await request(app)
          .post('/api/wishlist/items')
          .set('Cookie', cookieA)
          .send({ productId: 'bad-id' })
      ).status,
    ).toBe(400)

    expect(
      (
        await request(app)
          .post('/api/wishlist/items')
          .set('Cookie', cookieA)
          .send({ productId: String(inactiveProdId) })
      ).status,
    ).toBe(404)

    await request(app)
      .post('/api/wishlist/items')
      .set('Cookie', cookieA)
      .send({ productId: String(sofaId) })

    // User B does not see or remove User A's wishlist item
    const userBCheck = await request(app)
      .get(`/api/wishlist/check/${sofaId}`)
      .set('Cookie', cookieB)
    expect(userBCheck.body.data.isWishlisted).toBe(false)

    const userBRemove = await request(app)
      .delete(`/api/wishlist/items/${sofaId}`)
      .set('Cookie', cookieB)
    expect(userBRemove.status).toBe(404)
  })

  it('removes item and clears entire wishlist', async () => {
    await request(app)
      .post('/api/wishlist/items')
      .set('Cookie', cookieA)
      .send({ productId: String(sofaId) })
    await request(app)
      .post('/api/wishlist/items')
      .set('Cookie', cookieA)
      .send({ productId: String(outOfStockId) })

    const removed = await request(app)
      .delete(`/api/wishlist/items/${sofaId}`)
      .set('Cookie', cookieA)
    expect(removed.status).toBe(200)
    expect(removed.body.data.wishlist.itemCount).toBe(1)

    const cleared = await request(app)
      .delete('/api/wishlist')
      .set('Cookie', cookieA)
    expect(cleared.status).toBe(200)
    expect(cleared.body.data.wishlist.itemCount).toBe(0)
  })

  it('moves active in-stock item to cart using default variant and removes from wishlist only on success', async () => {
    await request(app)
      .post('/api/wishlist/items')
      .set('Cookie', cookieA)
      .send({ productId: String(sofaId) })

    const moved = await request(app)
      .post(`/api/wishlist/items/${sofaId}/move-to-cart`)
      .set('Cookie', cookieA)
      .send({})
    expect(moved.status).toBe(200)
    expect(moved.body.data.cart.items).toHaveLength(1)
    expect(moved.body.data.cart.items[0].selectedColor).toBe('Beige')
    expect(moved.body.data.wishlist.itemCount).toBe(0)
  })

  it('keeps product in wishlist if moving to cart fails (out of stock)', async () => {
    await request(app)
      .post('/api/wishlist/items')
      .set('Cookie', cookieA)
      .send({ productId: String(outOfStockId) })

    const failedMove = await request(app)
      .post(`/api/wishlist/items/${outOfStockId}/move-to-cart`)
      .set('Cookie', cookieA)
      .send({})
    expect(failedMove.status).toBe(400)

    const check = await request(app)
      .get(`/api/wishlist/check/${outOfStockId}`)
      .set('Cookie', cookieA)
    expect(check.body.data.isWishlisted).toBe(true)
  })
})
