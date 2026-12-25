import fs from 'fs'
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

const { FURNITURE_ASSETS } = await import(
  '../../Frontend/src/features/exploreHome/constants/furnitureAssets.js'
)
const { FURNITURE_MATERIAL_CONFIG, resolveFurnitureMaterialOverride } =
  await import(
    '../../Frontend/src/features/exploreHome/constants/furnitureMaterialConfig.js'
  )
const { ROOM_CAMERA_CONFIG, ROOM_NAV_ORDER } = await import(
  '../../Frontend/src/features/exploreHome/constants/roomCameraConfig.js'
)

describe('AUREVA 3D Explore Home – End-to-End Integration & Data Integrity Audit', () => {
  let products
  let carts
  let userA
  let userB
  let cookieA
  let cookieB
  let sofa
  let wardrobeOut
  let archivedPiece

  beforeEach(() => {
    vi.restoreAllMocks()

    sofa = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Arlo Lounge Sofa',
      slug: 'arlo-lounge-sofa',
      sku: 'LIV-ARLO-001',
      price: 48999,
      compareAtPrice: 56999,
      stock: 3,
      thumbnail: '',
      images: [],
      material: 'Fabric',
      availableColors: [
        { name: 'Beige', hex: '#E4D5C2' },
        { name: 'Grey', hex: '#8F8A82' },
        { name: 'Brown', hex: '#684B38' },
      ],
      isActive: true,
    }
    wardrobeOut = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Camden Wardrobe',
      slug: 'camden-wardrobe',
      sku: 'BED-CAM-001',
      price: 68999,
      stock: 0,
      thumbnail: '',
      images: [],
      material: 'Solid Wood',
      availableColors: [
        { name: 'Beige', hex: '#E4D5C2' },
        { name: 'Natural Wood', hex: '#A47C59' },
        { name: 'White', hex: '#F5F2EC' },
      ],
      isActive: true,
    }
    archivedPiece = {
      _id: new mongoose.Types.ObjectId(),
      name: 'Archived Console',
      slug: 'archived-console',
      sku: 'OLD-CON-999',
      price: 19999,
      stock: 5,
      availableColors: [],
      isActive: false,
    }

    products = [sofa, wardrobeOut, archivedPiece]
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

    vi.spyOn(User, 'findById').mockImplementation((id) => ({
      select: async () => {
        const sid = String(id)
        if (sid === String(userA._id)) return userA
        if (sid === String(userB._id)) return userB
        return null
      },
    }))

    vi.spyOn(Offer, 'find').mockReturnValue({
      sort: async () => [],
    })

    const matchQuery = (query = {}) => {
      return products.filter((p) => {
        if (query.isActive !== undefined && p.isActive !== query.isActive) return false
        if (query._id && String(p._id) !== String(query._id)) return false
        if (query.slug && typeof query.slug === 'string' && p.slug !== query.slug) {
          return false
        }
        if (Array.isArray(query.$or)) {
          return query.$or.some((clause) => {
            if (clause._id?.$in) {
              return clause._id.$in.some((id) => String(id) === String(p._id))
            }
            if (clause.slug?.$in) {
              return clause.slug.$in.includes(p.slug)
            }
            return false
          })
        }
        return true
      })
    }

    vi.spyOn(Product, 'findOne').mockImplementation((query) => ({
      select: () => {
        const doc = matchQuery(query)[0] || null
        const p = Promise.resolve(doc)
        p.populate = async () => doc
        p.lean = async () => doc
        return p
      },
      populate: () => ({
        lean: async () => matchQuery(query)[0] || null,
      }),
      lean: async () => matchQuery(query)[0] || null,
    }))

    vi.spyOn(Product, 'find').mockImplementation((query) => ({
      select: async () => matchQuery(query),
    }))

    const createCartDoc = (userId) => {
      const doc = {
        _id: new mongoose.Types.ObjectId(),
        user: userId,
        items: [],
        updatedAt: new Date(),
        async save() {
          for (const item of this.items) {
            if (!item._id) item._id = new mongoose.Types.ObjectId()
          }
          this.updatedAt = new Date()
          carts.set(String(userId), this)
          return this
        },
        async populate() {
          return {
            ...this,
            items: this.items.map((item) => ({
              ...item,
              product:
                products.find((p) => String(p._id) === String(item.product)) ||
                item.product,
            })),
          }
        },
      }
      return doc
    }

    vi.spyOn(Cart, 'findOne').mockImplementation((query) => {
      const found = carts.get(String(query.user)) || null
      const result = Promise.resolve(found)
      result.populate = async () => {
        if (!found) return null
        return {
          ...found,
          items: found.items.map((item) => ({
            ...item,
            product:
              products.find((p) => String(p._id) === String(item.product)) ||
              item.product,
          })),
        }
      }
      return result
    })

    // Support `new Cart({ user, items })`
    const OriginalCart = Cart.prototype
    vi.spyOn(Cart.prototype, 'save').mockImplementation(async function saveMock() {
      const doc = createCartDoc(this.user)
      doc.items = (this.items || []).map((i) => ({
        _id: i._id || new mongoose.Types.ObjectId(),
        product: i.product,
        quantity: i.quantity,
        selectedColor: i.selectedColor || '',
        selectedMaterial: i.selectedMaterial || '',
      }))
      await doc.save()
      return doc
    })
    void OriginalCart
  })

  // ---------- 1. Frontend Architecture & Mapping Audit ----------
  it('keeps /explore-home out of Navbar and Footer links and matches promo room tags', () => {
    const navSrc = fs.readFileSync('D:/AUREVA/Frontend/src/data/navigation.js', 'utf8')
    const promoSrc = fs.readFileSync(
      'D:/AUREVA/Frontend/src/components/home/ExploreHomePromo.jsx',
      'utf8',
    )

    expect(navSrc).not.toContain('/explore-home')
    expect(promoSrc).toContain('to="/explore-home"')
    expect(promoSrc).toContain('Explore Your Dream Home')
    expect(promoSrc).toContain('Explore 3D Home')
    // Must not advertise non-existent rooms
    expect(promoSrc).not.toContain("'Kitchen'")
    expect(promoSrc).not.toContain("'Balcony'")
    for (const label of ['Living Room', 'Bedroom', 'Dining Room', 'Workspace']) {
      expect(promoSrc).toContain(`'${label}'`)
    }
  })

  it('has 28 unique furniture assets, valid rooms, and 100% material config coverage', () => {
    expect(FURNITURE_ASSETS).toHaveLength(28)

    const ids = FURNITURE_ASSETS.map((a) => a.furnitureId)
    expect(new Set(ids).size).toBe(28)

    for (const asset of FURNITURE_ASSETS) {
      expect(ROOM_NAV_ORDER).toContain(asset.roomId)
      expect(ROOM_CAMERA_CONFIG[asset.roomId]).toBeDefined()
      if (asset.productSlug) {
        expect(FURNITURE_MATERIAL_CONFIG[asset.productSlug]).toBeDefined()
      }
    }

    // Unsupported colors must return null
    expect(resolveFurnitureMaterialOverride('arlo-lounge-sofa', 'Neon Purple')).toBeNull()
    expect(resolveFurnitureMaterialOverride('arlo-lounge-sofa', 'Grey')?.color).toBeTruthy()
  })

  it('does not expose private backend secrets inside Frontend/src', () => {
    const forbidden = [
      'RAZORPAY_SECRET',
      'OPENAI_API_KEY',
      'CLOUDFLARE_API_TOKEN',
      'MONGODB_URI',
      'JWT_SECRET',
      'CLOUDINARY_API_SECRET',
      'SMTP_PASS',
    ]

    const walk = (dir) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true })
      const files = []
      for (const e of entries) {
        const full = `${dir}/${e.name}`
        if (e.isDirectory()) files.push(...walk(full))
        else if (/\.(js|jsx|ts|tsx)$/.test(e.name)) files.push(full)
      }
      return files
    }

    for (const file of walk('D:/AUREVA/Frontend/src')) {
      const content = fs.readFileSync(file, 'utf8')
      for (const key of forbidden) {
        expect(content, `Secret identifier ${key} found in ${file}`).not.toContain(key)
      }
    }
  })

  // ---------- 2. Backend Security, Price Trust, Variants & Failure Cases ----------
  it('blocks unauthenticated cart writes with 401', async () => {
    const res = await request(app).post('/api/cart/items').send({
      productId: String(sofa._id),
      quantity: 1,
      selectedColor: 'Beige',
    })
    expect(res.status).toBe(401)
  })

  it('rejects unsupported color variants and out-of-stock products from 3D home', async () => {
    const badColorRes = await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({
        productId: String(sofa._id),
        quantity: 1,
        selectedColor: 'Neon Purple',
      })
    expect(badColorRes.status).toBe(400)
    expect(badColorRes.body.message).toMatch(/not available/i)

    const outOfStockRes = await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({
        productId: String(wardrobeOut._id),
        quantity: 1,
        selectedColor: 'Beige',
      })
    expect(outOfStockRes.status).toBe(400)
    expect(outOfStockRes.body.message).toMatch(/out of stock/i)
  })

  it('ignores client-tampered price/stock and computes cart totals strictly from MongoDB', async () => {
    const res = await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({
        productId: String(sofa._id),
        quantity: 2,
        selectedColor: 'Grey',
        selectedMaterial: 'Fabric',
        price: 1,
        unitPrice: 1,
        stock: 999,
      })

    expect(res.status).toBe(200)
    const cart = res.body.data.cart
    expect(cart.items).toHaveLength(1)
    expect(cart.items[0].selectedColor).toBe('Grey')
    expect(cart.items[0].unitPrice).toBe(48999)
    expect(cart.summary.cartSubtotal).toBe(97998)
  })

  it('merges guest 3D collection items safely: clamps stock, coerces invalid color, skips out-of-stock/inactive', async () => {
    const res = await request(app)
      .post('/api/cart/merge-guest')
      .set('Cookie', cookieA)
      .send({
        items: [
          {
            slug: 'arlo-lounge-sofa',
            quantity: 10, // Exceeds DB stock of 3
            selectedColor: 'Unsupported Pink', // Coerced to canonical first color
            price: 1,
          },
          {
            slug: 'camden-wardrobe', // Out of stock
            quantity: 1,
            selectedColor: 'Beige',
          },
          {
            slug: 'archived-console', // Inactive
            quantity: 1,
          },
        ],
      })

    expect(res.status).toBe(200)
    const { cart, skippedItems } = res.body.data
    expect(cart.items).toHaveLength(1)
    expect(cart.items[0].quantity).toBe(3) // Clamped to live DB stock
    expect(cart.items[0].selectedColor).toBe('Beige')
    expect(cart.items[0].unitPrice).toBe(48999)
    expect(cart.summary.cartSubtotal).toBe(48999 * 3)
    expect(skippedItems.length).toBeGreaterThanOrEqual(2)
  })

  it('isolates authenticated cart data between User A and User B', async () => {
    const addRes = await request(app)
      .post('/api/cart/items')
      .set('Cookie', cookieA)
      .send({
        productId: String(sofa._id),
        quantity: 1,
        selectedColor: 'Brown',
      })
    expect(addRes.status).toBe(200)
    const itemIdA = addRes.body.data.cart.items[0].itemId

    const userBCart = await request(app).get('/api/cart').set('Cookie', cookieB)
    expect(userBCart.status).toBe(200)
    expect(userBCart.body.data.cart.items).toHaveLength(0)

    const crossDelete = await request(app)
      .delete(`/api/cart/items/${itemIdA}`)
      .set('Cookie', cookieB)
    expect(crossDelete.status).toBe(404)
  })

  it('destructures only exported StoreProvider keys across all exploreHome components', () => {
    const providerSrc = fs.readFileSync('D:/AUREVA/Frontend/src/context/StoreProvider.jsx', 'utf8')
    const walk = (dir) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true })
      const files = []
      for (const e of entries) {
        const full = `${dir}/${e.name}`
        if (e.isDirectory()) files.push(...walk(full))
        else if (/\.(js|jsx)$/.test(e.name)) files.push(full)
      }
      return files
    }

    const destructureRegex = /const\s*\{([^}]+)\}\s*=\s*useStore\(\)/g
    for (const file of walk('D:/AUREVA/Frontend/src/features/exploreHome')) {
      const src = fs.readFileSync(file, 'utf8')
      for (const match of src.matchAll(destructureRegex)) {
        const keys = match[1]
          .split(',')
          .map((part) => part.trim().split(':')[0].trim())
          .filter(Boolean)
        for (const key of keys) {
          expect(
            providerSrc.includes(`${key},`) || providerSrc.includes(`${key}:`),
            `Unknown useStore() key "${key}" in ${file}`,
          ).toBe(true)
        }
      }
    }
  })
})
