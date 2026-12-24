import mongoose from 'mongoose'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'

const { default: app } = await import('../src/app.js')
const { default: Address } = await import('../src/models/Address.js')
const { default: Cart } = await import('../src/models/Cart.js')
const { default: Order } = await import('../src/models/Order.js')
const { default: Product } = await import('../src/models/Product.js')
const { default: User } = await import('../src/models/User.js')
const { default: Wishlist } = await import('../src/models/Wishlist.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')

describe('AUREVA Step 13 – User Account Management APIs', () => {
  let users
  let orders
  let addresses
  let wishlists
  let carts
  let products
  let userA
  let userB
  let cookieA
  let cookieB
  let activeProd1
  let activeProd2
  let inactiveProd

  beforeEach(() => {
    vi.restoreAllMocks()

    const createdBase = new Date('2026-01-10T10:00:00.000Z')
    const updatedLater = new Date('2026-03-15T12:30:00.000Z')
    const loginTime = new Date('2026-04-01T08:00:00.000Z')

    userA = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Meera',
      lastName: 'Nair',
      email: 'meera@example.com',
      phone: '+91 98765 43210',
      password: '$2b$10$hidden_bcrypt_hash_never_return',
      role: 'customer',
      profileImage: 'https://example.com/meera.jpg',
      isEmailVerified: true,
      isActive: true,
      lastLogin: loginTime,
      tokenVersion: 0,
      passwordResetTokenHash: 'secret_reset_hash_never_return',
      passwordResetExpiresAt: new Date(Date.now() + 60000),
      accountSettings: {
        orderUpdates: true,
        newArrivals: true,
        designJournal: false,
        smsDelivery: true,
      },
      createdAt: createdBase,
      updatedAt: updatedLater,
    }

    userB = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Vikram',
      lastName: 'Rao',
      email: 'vikram@example.com',
      phone: '',
      password: '$2b$10$other_hidden_hash',
      role: 'customer',
      profileImage: '',
      isEmailVerified: false,
      isActive: true,
      lastLogin: null,
      tokenVersion: 0,
      // Legacy user with NO accountSettings field stored yet
      createdAt: createdBase,
      updatedAt: createdBase,
    }

    users = [userA, userB]
    cookieA = `aureva_token=${signAuthToken({ userId: userA._id, role: 'customer', tokenVersion: 0 })}`
    cookieB = `aureva_token=${signAuthToken({ userId: userB._id, role: 'customer', tokenVersion: 0 })}`

    activeProd1 = { _id: new mongoose.Types.ObjectId(), isActive: true }
    activeProd2 = { _id: new mongoose.Types.ObjectId(), isActive: true }
    inactiveProd = { _id: new mongoose.Types.ObjectId(), isActive: false }
    products = [activeProd1, activeProd2, inactiveProd]

    // User A has 6 orders across statuses (so recentOrders caps at 5!)
    orders = [
      {
        _id: new mongoose.Types.ObjectId(),
        user: userA._id,
        orderNumber: 'AUR-1001',
        grandTotal: 45000,
        currency: 'INR',
        orderStatus: 'delivered',
        paymentStatus: 'paid',
        paymentMethod: 'online',
        items: [{ quantity: 1 }],
        createdAt: new Date('2026-01-20T10:00:00.000Z'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        user: userA._id,
        orderNumber: 'AUR-1002',
        grandTotal: 18000,
        currency: 'INR',
        orderStatus: 'delivered',
        paymentStatus: 'paid',
        paymentMethod: 'online',
        items: [{ quantity: 2 }],
        createdAt: new Date('2026-02-01T10:00:00.000Z'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        user: userA._id,
        orderNumber: 'AUR-1003',
        grandTotal: 22000,
        currency: 'INR',
        orderStatus: 'confirmed',
        paymentStatus: 'paid',
        paymentMethod: 'online',
        items: [{ quantity: 1 }],
        createdAt: new Date('2026-02-15T10:00:00.000Z'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        user: userA._id,
        orderNumber: 'AUR-1004',
        grandTotal: 12000,
        currency: 'INR',
        orderStatus: 'processing',
        paymentStatus: 'pending',
        paymentMethod: 'cod',
        items: [{ quantity: 1 }],
        createdAt: new Date('2026-03-01T10:00:00.000Z'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        user: userA._id,
        orderNumber: 'AUR-1005',
        grandTotal: 30000,
        currency: 'INR',
        orderStatus: 'shipped',
        paymentStatus: 'paid',
        paymentMethod: 'online',
        items: [{ quantity: 1 }],
        createdAt: new Date('2026-03-10T10:00:00.000Z'),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        user: userA._id,
        orderNumber: 'AUR-1006',
        grandTotal: 9500,
        currency: 'INR',
        orderStatus: 'cancelled',
        paymentStatus: 'refund-pending',
        paymentMethod: 'online',
        items: [{ quantity: 1 }],
        createdAt: new Date('2026-03-20T10:00:00.000Z'),
      },
    ]

    addresses = [
      { _id: new mongoose.Types.ObjectId(), user: userA._id },
      { _id: new mongoose.Types.ObjectId(), user: userA._id },
    ]

    // Wishlist for user A contains 2 active + 1 inactive product -> overview counts ONLY 2 active!
    wishlists = [
      {
        user: userA._id,
        products: [activeProd1._id, activeProd2._id, inactiveProd._id],
      },
    ]

    carts = [
      {
        user: userA._id,
        items: [{ quantity: 2 }, { quantity: 1 }],
      },
    ]

    // Mocks
    vi.spyOn(User, 'findById').mockImplementation((id) => {
      const chain = {
        select() {
          return chain
        },
        then(resolve, reject) {
          const found = users.find((u) => String(u._id) === String(id)) || null
          return Promise.resolve(found).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(User, 'findByIdAndUpdate').mockImplementation((id, updateObj) => {
      const chain = {
        select() {
          return chain
        },
        then(resolve, reject) {
          const idx = users.findIndex((u) => String(u._id) === String(id))
          if (idx === -1) return Promise.resolve(null).then(resolve, reject)
          const target = users[idx]
          const setData = updateObj.$set || {}
          for (const [k, v] of Object.entries(setData)) {
            if (k.startsWith('accountSettings.')) {
              const subKey = k.split('.')[1]
              target.accountSettings = {
                ...(target.accountSettings || {}),
                [subKey]: v,
              }
            } else {
              target[k] = v
            }
          }
          target.updatedAt = new Date()
          return Promise.resolve(target).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Order, 'aggregate').mockImplementation(async (pipeline) => {
      const matchUser = pipeline[0]?.$match?.user
      const counts = new Map()
      for (const o of orders) {
        if (String(o.user) !== String(matchUser)) continue
        counts.set(o.orderStatus, (counts.get(o.orderStatus) || 0) + 1)
      }
      return Array.from(counts.entries()).map(([_id, count]) => ({ _id, count }))
    })

    vi.spyOn(Order, 'find').mockImplementation((filter) => {
      let limitVal = 100
      const chain = {
        sort() {
          return chain
        },
        limit(n) {
          limitVal = n
          return chain
        },
        select() {
          return chain
        },
        then(resolve, reject) {
          const result = orders
            .filter((o) => String(o.user) === String(filter.user))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, limitVal)
          return Promise.resolve(result).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Wishlist, 'findOne').mockImplementation((filter) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const found = wishlists.find((w) => String(w.user) === String(filter.user)) || null
        return Promise.resolve(found).then(resolve, reject)
      },
    }))

    vi.spyOn(Product, 'countDocuments').mockImplementation(async (filter) => {
      const allowedIds = (filter._id?.$in || []).map(String)
      return products.filter(
        (p) =>
          allowedIds.includes(String(p._id)) &&
          (filter.isActive === undefined || p.isActive === filter.isActive),
      ).length
    })

    vi.spyOn(Address, 'countDocuments').mockImplementation(async (filter) => {
      return addresses.filter((a) => String(a.user) === String(filter.user)).length
    })

    vi.spyOn(Cart, 'findOne').mockImplementation((filter) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        const found = carts.find((c) => String(c.user) === String(filter.user)) || null
        return Promise.resolve(found).then(resolve, reject)
      },
    }))
  })

  it('rejects unauthenticated requests to all account endpoints with 401', async () => {
    expect((await request(app).get('/api/account/overview')).status).toBe(401)
    expect((await request(app).get('/api/account/profile')).status).toBe(401)
    expect((await request(app).patch('/api/account/profile').send({ firstName: 'X' })).status).toBe(401)
    expect((await request(app).get('/api/account/settings')).status).toBe(401)
    expect((await request(app).patch('/api/account/settings').send({ orderUpdates: false })).status).toBe(401)
    expect((await request(app).get('/api/account/activity')).status).toBe(401)
  })

  it('returns accurate account overview counts, recent orders, and zero sensitive fields', async () => {
    const res = await request(app)
      .get(`/api/account/overview?userId=${userB._id}`) // Ignored — strictly scoped to cookieA!
      .set('Cookie', cookieA)

    expect(res.status).toBe(200)
    const { profile, stats, recentOrders } = res.body.data

    expect(profile.email).toBe('meera@example.com')
    expect(profile.profileImage).toBe('https://example.com/meera.jpg')
    expect(profile.isEmailVerified).toBe(true)
    expect(profile.password).toBeUndefined()
    expect(profile.passwordResetTokenHash).toBeUndefined()
    expect(profile.tokenVersion).toBeUndefined()

    expect(stats).toEqual({
      totalOrders: 6,
      deliveredOrders: 2,
      pendingOrders: 2, // confirmed + processing
      shippedOrders: 1,
      cancelledOrders: 1,
      wishlistCount: 2, // Excludes inactive product
      savedAddressCount: 2,
      cartItemCount: 2,
      cartTotalQuantity: 3,
    })

    // Capped at 5 most recent orders, newest first
    expect(recentOrders).toHaveLength(5)
    expect(recentOrders[0].orderNumber).toBe('AUR-1006')
    expect(recentOrders[4].orderNumber).toBe('AUR-1002')
  })

  it('handles empty account overview cleanly with zero counts and empty arrays', async () => {
    const res = await request(app)
      .get('/api/account/overview')
      .set('Cookie', cookieB)

    expect(res.status).toBe(200)
    expect(res.body.data.profile.email).toBe('vikram@example.com')
    expect(res.body.data.stats).toEqual({
      totalOrders: 0,
      deliveredOrders: 0,
      pendingOrders: 0,
      shippedOrders: 0,
      cancelledOrders: 0,
      wishlistCount: 0,
      savedAddressCount: 0,
      cartItemCount: 0,
      cartTotalQuantity: 0,
    })
    expect(res.body.data.recentOrders).toEqual([])
  })

  it('fetches and updates profile while blocking role, email, and privilege escalation', async () => {
    const fetched = await request(app).get('/api/account/profile').set('Cookie', cookieA)
    expect(fetched.status).toBe(200)
    expect(fetched.body.data.profile.email).toBe('meera@example.com')
    expect(fetched.body.data.profile.password).toBeUndefined()

    // Attempt invalid phone & invalid image URL
    expect(
      (await request(app).patch('/api/account/profile').set('Cookie', cookieA).send({ phone: 'abc' })).status,
    ).toBe(400)
    expect(
      (
        await request(app)
          .patch('/api/account/profile')
          .set('Cookie', cookieA)
          .send({ profileImage: 'javascript:alert(1)' })
      ).status,
    ).toBe(400)
    // Empty update rejected
    expect((await request(app).patch('/api/account/profile').set('Cookie', cookieA).send({})).status).toBe(400)

    // Attempt role/email/status injection alongside valid updates
    const updated = await request(app)
      .patch('/api/account/profile')
      .set('Cookie', cookieA)
      .send({
        firstName: 'Meera K.',
        phone: '+91 90000 11111',
        role: 'admin',
        email: 'hacked@example.com',
        isActive: false,
        isEmailVerified: false,
        userId: String(userB._id),
      })

    expect(updated.status).toBe(200)
    expect(updated.body.data.profile.firstName).toBe('Meera K.')
    expect(updated.body.data.profile.phone).toBe('+91 90000 11111')
    expect(updated.body.data.profile.role).toBe('customer')
    expect(updated.body.data.profile.email).toBe('meera@example.com')
    expect(updated.body.data.profile.isActive).toBe(true)
    expect(updated.body.data.profile.isEmailVerified).toBe(true)
    // User B untouched
    expect(userB.firstName).toBe('Vikram')
  })

  it('returns default account settings for legacy users and preserves untouched fields on partial update', async () => {
    // Legacy user B has no stored accountSettings yet
    const legacy = await request(app).get('/api/account/settings').set('Cookie', cookieB)
    expect(legacy.status).toBe(200)
    expect(legacy.body.data.settings).toEqual({
      orderUpdates: true,
      newArrivals: true,
      designJournal: false,
      smsDelivery: true,
    })

    // Validation errors
    expect(
      (await request(app).patch('/api/account/settings').set('Cookie', cookieA).send({ orderUpdates: 'yes' })).status,
    ).toBe(400)
    expect((await request(app).patch('/api/account/settings').set('Cookie', cookieA).send({})).status).toBe(400)

    // Partial update preserves existing settings and strips sensitive fields
    const patched = await request(app)
      .patch('/api/account/settings')
      .set('Cookie', cookieA)
      .send({
        designJournal: true,
        smsDelivery: false,
        role: 'admin',
        isActive: false,
      })

    expect(patched.status).toBe(200)
    expect(patched.body.data.settings).toEqual({
      orderUpdates: true, // Preserved!
      newArrivals: true, // Preserved!
      designJournal: true, // Updated
      smsDelivery: false, // Updated
    })
    expect(userA.role).toBe('customer')
    expect(userA.isActive).toBe(true)
  })

  it('returns paginated authentic account activity with type filtering and no invented records', async () => {
    // User A: 6 orders + account_created + profile_updated + last_login = 9 real events
    const page1 = await request(app)
      .get('/api/account/activity?page=1&limit=4')
      .set('Cookie', cookieA)
    expect(page1.status).toBe(200)
    expect(page1.body.data.activities).toHaveLength(4)
    expect(page1.body.data.pagination.totalActivities).toBe(9)
    expect(page1.body.data.pagination.totalPages).toBe(3)
    expect(page1.body.data.pagination.hasNextPage).toBe(true)
    expect(page1.body.data.activities[0].event).toBe('last_login')

    // Filter only orders
    const onlyOrders = await request(app)
      .get('/api/account/activity?type=order&limit=10')
      .set('Cookie', cookieA)
    expect(onlyOrders.status).toBe(200)
    expect(onlyOrders.body.data.activities).toHaveLength(6)
    expect(onlyOrders.body.data.activities.every((a) => a.type === 'order')).toBe(true)

    // User B: no orders, no lastLogin, updatedAt === createdAt -> strictly 1 real event (account_created)
    const userBActivity = await request(app)
      .get('/api/account/activity')
      .set('Cookie', cookieB)
    expect(userBActivity.status).toBe(200)
    expect(userBActivity.body.data.activities).toHaveLength(1)
    expect(userBActivity.body.data.activities[0].event).toBe('account_created')
  })

  it('initializes default accountSettings on new User schema documents', async () => {
    const doc = new User({
      firstName: 'Tara',
      email: 'tara@example.com',
      password: 'hashed_password_value',
    })
    await doc.validate()
    expect(doc.accountSettings.orderUpdates).toBe(true)
    expect(doc.accountSettings.newArrivals).toBe(true)
    expect(doc.accountSettings.designJournal).toBe(false)
    expect(doc.accountSettings.smsDelivery).toBe(true)
  })
})
