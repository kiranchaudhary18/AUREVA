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

describe('AUREVA – Guest Cart & Wishlist Merge APIs', () => {
  let userA
  let userB
  let cookieA
  let cookieB
  let sofa
  let chair
  let outOfStockLamp
  let inactiveTable
  let products
  let carts
  let wishlists

  beforeEach(() => {
    vi.restoreAllMocks()

    userA = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Kiran',
      lastName: 'Patel',
      email: 'kiran@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    userB = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Meera',
      lastName: 'Shah',
      email: 'meera@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }

    cookieA = `aureva_token=${signAuthToken({ userId: userA._id, role: 'customer', tokenVersion: 0 })}`
    cookieB = `aureva_token=${signAuthToken({ userId: userB._id, role: 'customer', tokenVersion: 0 })}`

    sofa = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Arlo Lounge Sofa',
      slug: 'arlo-lounge-sofa',
      sku: 'LIV-ARLO-001',
      price: 48999,
      compareAtPrice: 56000,
      stock: 4,
      thumbnail: 'https://example.com/sofa.jpg',
      images: ['https://example.com/sofa.jpg'],
      material: 'Fabric',
      availableColors: [{ name: 'Sand Beige' }, { name: 'Walnut Brown' }],
      isActive: true,
    }
    chair = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Haven Accent Chair',
      slug: 'haven-accent-chair',
      sku: 'LIV-HAVEN-002',
      price: 15999,
      stock: 5,
      thumbnail: 'https://example.com/chair.jpg',
      images: ['https://example.com/chair.jpg'],
      material: 'Solid Wood',
      availableColors: [{ name: 'Natural Oak' }],
      isActive: true,
    }
    outOfStockLamp = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Aura Floor Lamp',
      slug: 'aura-floor-lamp',
      sku: 'DEC-AURA-003',
      price: 8999,
      stock: 0,
      isActive: true,
      availableColors: [],
    }
    inactiveTable = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Retired Table',
      slug: 'retired-table',
      sku: 'DIN-RET-004',
      price: 22000,
      stock: 3,
      isActive: false,
      availableColors: [],
    }

    products = [sofa, chair, outOfStockLamp, inactiveTable]

    // Existing account cart for userA already has 2x Sofa (Sand Beige, Boucle)
    carts = [
      {
        _id: new mongoose.Types.ObjectId(),
        user: userA._id,
        items: [
          {
            _id: new mongoose.Types.ObjectId(),
            product: sofa._id,
            quantity: 2,
            selectedColor: 'Sand Beige',
            selectedMaterial: 'Boucle',
          },
        ],
        async save() {
          for (const item of this.items) {
            if (!item._id) item._id = new mongoose.Types.ObjectId()
          }
          const idx = carts.findIndex((c) => String(c.user) === String(this.user))
          if (idx === -1) carts.push(this)
          else carts[idx] = this
          return this
        },
      },
    ]

    // Existing account wishlist for userA already has Chair
    wishlists = [
      {
        _id: new mongoose.Types.ObjectId(),
        user: userA._id,
        products: [chair._id],
        updatedAt: new Date(),
        async save() {
          const idx = wishlists.findIndex((w) => String(w.user) === String(this.user))
          if (idx === -1) wishlists.push(this)
          else wishlists[idx] = this
          this.updatedAt = new Date()
          return this
        },
      },
    ]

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

    vi.spyOn(Offer, 'find').mockImplementation(() => ({
      sort() {
        return Promise.resolve([])
      },
    }))

    vi.spyOn(Product, 'find').mockImplementation((filter) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const matched = products.filter((p) => {
          if (filter.isActive !== undefined && p.isActive !== filter.isActive) return false
          if (Array.isArray(filter.$or)) {
            return filter.$or.some((clause) => {
              if (clause._id?.$in) {
                return clause._id.$in.map(String).includes(String(p._id))
              }
              if (clause.slug?.$in) {
                return clause.slug.$in.map(String).includes(String(p.slug))
              }
              return false
            })
          }
          return true
        })
        return Promise.resolve(matched).then(resolve, reject)
      },
    }))

    vi.spyOn(Cart, 'findOne').mockImplementation((filter) => {
      let shouldPopulate = false
      const chain = {
        populate() {
          shouldPopulate = true
          return chain
        },
        then(resolve, reject) {
          const found = carts.find((c) => String(c.user) === String(filter.user)) || null
          if (!found) return Promise.resolve(null).then(resolve, reject)
          if (!shouldPopulate) return Promise.resolve(found).then(resolve, reject)
          const populated = {
            ...found,
            items: found.items.map((item) => ({
              ...item,
              product: products.find((p) => String(p._id) === String(item.product)) || null,
            })),
          }
          return Promise.resolve(populated).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Wishlist, 'findOne').mockImplementation((filter) => {
      let shouldPopulate = false
      const chain = {
        populate() {
          shouldPopulate = true
          return chain
        },
        then(resolve, reject) {
          const found = wishlists.find((w) => String(w.user) === String(filter.user)) || null
          if (!found) return Promise.resolve(null).then(resolve, reject)
          if (!shouldPopulate) return Promise.resolve(found).then(resolve, reject)
          const populated = {
            ...found,
            products: found.products.map((pid) =>
              products.find((p) => String(p._id) === String(pid)) || null,
            ),
          }
          return Promise.resolve(populated).then(resolve, reject)
        },
      }
      return chain
    })
  })

  it('rejects unauthenticated requests to merge endpoints with 401', async () => {
    expect((await request(app).post('/api/cart/merge-guest').send({ items: [] })).status).toBe(401)
    expect((await request(app).post('/api/wishlist/merge-guest').send({ items: [] })).status).toBe(401)
  })

  it('merges guest cart items into account cart: combines matching variants, keeps different variants separate, clamps stock, skips unavailable, ignores tampered prices', async () => {
    const res = await request(app)
      .post('/api/cart/merge-guest')
      .set('Cookie', cookieA)
      .send({
        items: [
          // Same variant as existing (qty 2 + 5 -> clamped to stock 4!)
          {
            slug: 'arlo-lounge-sofa',
            quantity: 5,
            selectedColor: 'Sand Beige',
            selectedMaterial: 'Boucle',
            price: 1, // Tampered price MUST be ignored!
          },
          // Different variant of same sofa -> separate line item!
          {
            productId: String(sofa._id),
            quantity: 1,
            selectedColor: 'Walnut Brown',
            selectedMaterial: 'Leather',
          },
          // New product matched by slug
          {
            slug: 'haven-accent-chair',
            quantity: 2,
          },
          // Out of stock -> skipped safely
          {
            productId: String(outOfStockLamp._id),
            quantity: 1,
          },
          // Inactive -> skipped safely
          {
            slug: 'retired-table',
            quantity: 1,
          },
        ],
      })

    expect(res.status).toBe(200)
    const { cart, mergedCount, mergedKeys, skippedItems } = res.body.data
    expect(mergedCount).toBe(3)
    expect(mergedKeys).toContain('arlo-lounge-sofa')
    expect(mergedKeys).toContain('haven-accent-chair')
    expect(mergedKeys).not.toContain('retired-table')
    expect(cart.items).toHaveLength(3)

    // Existing Sand Beige sofa quantity clamped from 2 + 5 to stock 4 with REAL DB price 48999
    const sandSofa = cart.items.find((i) => i.selectedColor === 'Sand Beige')
    expect(sandSofa.quantity).toBe(4)
    expect(sandSofa.unitPrice).toBe(48999)

    // Separate Walnut Brown sofa line item preserved
    const walnutSofa = cart.items.find((i) => i.selectedColor === 'Walnut Brown')
    expect(walnutSofa.quantity).toBe(1)

    // Chair added
    const chairItem = cart.items.find((i) => i.product.slug === 'haven-accent-chair')
    expect(chairItem.quantity).toBe(2)

    // Authoritative subtotal = 4*48999 + 1*48999 + 2*15999 = 276993
    expect(cart.summary.cartSubtotal).toBe(276993)

    // Skipped items include stock-adjustment warning + OOS + inactive
    expect(skippedItems.length).toBe(3)

    // User B's cart remains completely isolated
    const bCart = await request(app).get('/api/cart').set('Cookie', cookieB)
    expect(bCart.body.data.cart.items).toHaveLength(0)
  })

  it('merges guest wishlist items idempotently, preserves existing account items, deduplicates, and skips inactive products', async () => {
    const res = await request(app)
      .post('/api/wishlist/merge-guest')
      .set('Cookie', cookieA)
      .send({
        items: [
          { slug: 'haven-accent-chair' }, // Already in userA wishlist!
          { slug: 'arlo-lounge-sofa' }, // New active product!
          { productId: String(sofa._id) }, // Duplicate inside same guest payload!
          { slug: 'retired-table' }, // Inactive -> skipped!
        ],
      })

    expect(res.status).toBe(200)
    const { wishlist, mergedCount, alreadySavedCount, mergedKeys, skippedItems } = res.body.data
    expect(mergedCount).toBe(1)
    expect(alreadySavedCount).toBe(2)
    expect(mergedKeys).toContain('arlo-lounge-sofa')
    expect(mergedKeys).toContain('haven-accent-chair')
    expect(mergedKeys).not.toContain('retired-table')
    expect(skippedItems).toHaveLength(1)
    expect(wishlist.itemCount).toBe(2)

    // Calling merge a second time is strictly idempotent (zero duplicates!)
    const retry = await request(app)
      .post('/api/wishlist/merge-guest')
      .set('Cookie', cookieA)
      .send({
        items: [{ slug: 'arlo-lounge-sofa' }, { slug: 'haven-accent-chair' }],
      })
    expect(retry.status).toBe(200)
    expect(retry.body.data.mergedCount).toBe(0)
    expect(retry.body.data.wishlist.itemCount).toBe(2)

    // User B's wishlist stays completely isolated
    const bWish = await request(app).get('/api/wishlist').set('Cookie', cookieB)
    expect(bWish.body.data.wishlist.itemCount).toBe(0)
  })
})
