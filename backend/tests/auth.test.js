import cookieParser from 'cookie-parser'
import express from 'express'
import mongoose from 'mongoose'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Ensure deterministic strong JWT secret for isolated tests
process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'

const { default: app } = await import('../src/app.js')
const { env } = await import('../src/config/env.js')
const { default: User } = await import('../src/models/User.js')
const { errorHandler } = await import('../src/middleware/errorHandler.js')
const { requireAuth } = await import('../src/middleware/authMiddleware.js')
const { requireRole } = await import('../src/middleware/roleMiddleware.js')
const { hashResetToken } = await import('../src/utils/passwordUtils.js')

// Prevent unit tests from attempting real outbound SMTP connections using local .env
env.smtp.host = ''
env.smtp.user = ''
env.smtp.pass = ''
env.smtp.from = ''

// Isolated mini-app so the test-only admin route runs before notFound middleware
const roleTestApp = express()
roleTestApp.use(cookieParser())
roleTestApp.get('/admin-only', requireAuth, requireRole('admin'), (_req, res) => {
  res.json({ success: true, message: 'Admin access granted' })
})
roleTestApp.use(errorHandler)

/**
 * Lightweight isolated in-memory User store mimicking Mongoose queries/select/save
 * so all auth routes run end-to-end with real bcrypt, JWT, cookies, and Zod
 * without touching any real MongoDB database.
 */
function createInMemoryUserStore() {
  const records = new Map()

  function wrapDoc(data) {
    const doc = {
      ...data,
      async save() {
        doc.updatedAt = new Date()
        records.set(String(doc._id), { ...doc })
        return doc
      },
    }
    delete doc.save
    Object.defineProperty(doc, 'save', {
      enumerable: false,
      value: async () => {
        doc.updatedAt = new Date()
        records.set(String(doc._id), { ...doc })
        return doc
      },
    })
    return doc
  }

  function makeQuery(result) {
    return {
      select() {
        return this
      },
      then(resolve, reject) {
        return Promise.resolve(result ? wrapDoc(result) : null).then(
          resolve,
          reject,
        )
      },
    }
  }

  vi.spyOn(User, 'findOne').mockImplementation((filter) => {
    const match = [...records.values()].find((item) => {
      if (filter.email && item.email !== filter.email) return false
      if (
        filter.passwordResetTokenHash &&
        item.passwordResetTokenHash !== filter.passwordResetTokenHash
      ) {
        return false
      }
      if (filter.passwordResetExpiresAt?.$gt) {
        if (
          !item.passwordResetExpiresAt ||
          item.passwordResetExpiresAt <= filter.passwordResetExpiresAt.$gt
        ) {
          return false
        }
      }
      return true
    })
    return makeQuery(match || null)
  })

  vi.spyOn(User, 'findById').mockImplementation((id) => {
    const match = records.get(String(id)) || null
    return makeQuery(match)
  })

  vi.spyOn(User, 'create').mockImplementation(async (payload) => {
    const normalizedEmail = payload.email.toLowerCase().trim()
    for (const item of records.values()) {
      if (item.email === normalizedEmail) {
        const err = new Error('Duplicate key')
        err.code = 11000
        err.keyPattern = { email: 1 }
        throw err
      }
    }
    const now = new Date()
    const created = {
      _id: new mongoose.Types.ObjectId(),
      firstName: payload.firstName,
      lastName: payload.lastName || '',
      email: normalizedEmail,
      phone: payload.phone || '',
      password: payload.password,
      role: payload.role || 'customer',
      profileImage: '',
      isEmailVerified: false,
      isActive: payload.isActive ?? true,
      lastLogin: null,
      tokenVersion: payload.tokenVersion ?? 0,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      createdAt: now,
      updatedAt: now,
    }
    records.set(String(created._id), created)
    return wrapDoc(created)
  })

  vi.spyOn(User, 'findByIdAndUpdate').mockImplementation(
    async (id, updateObj) => {
      const existing = records.get(String(id))
      if (!existing) return null
      const next = {
        ...existing,
        ...(updateObj.$set || {}),
        updatedAt: new Date(),
      }
      records.set(String(id), next)
      return wrapDoc(next)
    },
  )

  return records
}

describe('AUREVA Authentication & Authorization API', () => {
  let records

  beforeEach(() => {
    vi.restoreAllMocks()
    records = createInMemoryUserStore()
  })

  const validRegistration = {
    firstName: 'Ananya',
    lastName: 'Rao',
    email: '  ANANYA@Example.com ',
    phone: '+91 98765 43210',
    password: 'StrongPassword1',
    confirmPassword: 'StrongPassword1',
    role: 'admin', // Must be ignored (mass-assignment defense)
  }

  it('registers a customer, hashes password, enforces customer role, and sets HttpOnly cookie', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(validRegistration)

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.user.email).toBe('ananya@example.com')
    expect(res.body.data.user.role).toBe('customer')
    expect(res.body.data.user.password).toBeUndefined()

    const cookies = res.headers['set-cookie'] || []
    expect(cookies.some((c) => c.startsWith('aureva_token=') && c.includes('HttpOnly'))).toBe(true)

    const stored = [...records.values()][0]
    expect(stored.password).not.toBe('StrongPassword1')
    expect(stored.password.startsWith('$2')).toBe(true)
  })

  it('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send(validRegistration)
    const dup = await request(app).post('/api/auth/register').send(validRegistration)

    expect(dup.status).toBe(409)
    expect(dup.body.success).toBe(false)
  })

  it('logs in with valid credentials and updates lastLogin', async () => {
    await request(app).post('/api/auth/register').send(validRegistration)

    const res = await request(app).post('/api/auth/login').send({
      email: 'ananya@example.com',
      password: 'StrongPassword1',
    })

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.user.lastLogin).toBeTruthy()
    expect(res.body.data.user.password).toBeUndefined()
  })

  it('rejects invalid login with generic 401 message', async () => {
    await request(app).post('/api/auth/register').send(validRegistration)

    const wrongPass = await request(app).post('/api/auth/login').send({
      email: 'ananya@example.com',
      password: 'WrongPassword1',
    })
    const unknownUser = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'WrongPassword1',
    })

    expect(wrongPass.status).toBe(401)
    expect(unknownUser.status).toBe(401)
    expect(wrongPass.body.message).toBe('Invalid credentials')
    expect(unknownUser.body.message).toBe('Invalid credentials')
  })

  it('rejects inactive account login with 403', async () => {
    await request(app).post('/api/auth/register').send(validRegistration)
    const stored = [...records.values()][0]
    stored.isActive = false

    const res = await request(app).post('/api/auth/login').send({
      email: 'ananya@example.com',
      password: 'StrongPassword1',
    })

    expect(res.status).toBe(403)
    expect(res.body.success).toBe(false)
  })

  it('returns current user on GET /api/auth/me and rejects unauthenticated requests', async () => {
    const unauth = await request(app).get('/api/auth/me')
    expect(unauth.status).toBe(401)

    const reg = await request(app).post('/api/auth/register').send(validRegistration)
    const cookie = reg.headers['set-cookie']

    const me = await request(app).get('/api/auth/me').set('Cookie', cookie)
    expect(me.status).toBe(200)
    expect(me.body.data.user.email).toBe('ananya@example.com')
    expect(me.body.data.user.password).toBeUndefined()
  })

  it('updates allowed profile fields and blocks role/password injection', async () => {
    const reg = await request(app).post('/api/auth/register').send(validRegistration)
    const cookie = reg.headers['set-cookie']

    const res = await request(app)
      .patch('/api/auth/profile')
      .set('Cookie', cookie)
      .send({
        firstName: 'Ananya Updated',
        role: 'admin',
        isEmailVerified: true,
        password: 'HackedPassword1',
      })

    expect(res.status).toBe(200)
    expect(res.body.data.user.firstName).toBe('Ananya Updated')
    expect(res.body.data.user.role).toBe('customer')
    expect(res.body.data.user.isEmailVerified).toBe(false)
  })

  it('validates empty profile updates with 400', async () => {
    const reg = await request(app).post('/api/auth/register').send(validRegistration)
    const cookie = reg.headers['set-cookie']

    const res = await request(app)
      .patch('/api/auth/profile')
      .set('Cookie', cookie)
      .send({ role: 'admin' }) // Stripped → empty object

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('changes password, rejects wrong currentPassword, and invalidates previous JWT cookie', async () => {
    const reg = await request(app).post('/api/auth/register').send(validRegistration)
    const oldCookie = reg.headers['set-cookie']

    const bad = await request(app)
      .patch('/api/auth/change-password')
      .set('Cookie', oldCookie)
      .send({
        currentPassword: 'WrongPassword1',
        newPassword: 'NewStrongPassword2',
        confirmPassword: 'NewStrongPassword2',
      })
    expect(bad.status).toBe(401)

    const ok = await request(app)
      .patch('/api/auth/change-password')
      .set('Cookie', oldCookie)
      .send({
        currentPassword: 'StrongPassword1',
        newPassword: 'NewStrongPassword2',
        confirmPassword: 'NewStrongPassword2',
      })
    expect(ok.status).toBe(200)

    // Previous token cookie must now fail tokenVersion check
    const oldSessionCheck = await request(app)
      .get('/api/auth/me')
      .set('Cookie', oldCookie)
    expect(oldSessionCheck.status).toBe(401)

    // Refreshed cookie from change-password response works
    const newCookie = ok.headers['set-cookie']
    const newSessionCheck = await request(app)
      .get('/api/auth/me')
      .set('Cookie', newCookie)
    expect(newSessionCheck.status).toBe(200)
  })

  it('returns identical generic message on forgot-password for existing and missing emails', async () => {
    await request(app).post('/api/auth/register').send(validRegistration)

    const existingRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'ananya@example.com' })
    const missingRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'unknown@example.com' })

    expect(existingRes.status).toBe(200)
    expect(missingRes.status).toBe(200)
    expect(existingRes.body.message).toBe(missingRes.body.message)
    expect(existingRes.body.data).toBeUndefined()
  })

  it('rejects expired reset token and enforces single-use reset token consumption', async () => {
    await request(app).post('/api/auth/register').send(validRegistration)
    const stored = [...records.values()][0]

    // Expired token
    stored.passwordResetTokenHash = hashResetToken('expired-raw-token')
    stored.passwordResetExpiresAt = new Date(Date.now() - 60_000)

    const expiredRes = await request(app)
      .post('/api/auth/reset-password')
      .send({
        token: 'expired-raw-token',
        newPassword: 'ResetPassword9',
        confirmPassword: 'ResetPassword9',
      })
    expect(expiredRes.status).toBe(400)

    // Valid token consumed once
    stored.passwordResetTokenHash = hashResetToken('valid-raw-token')
    stored.passwordResetExpiresAt = new Date(Date.now() + 15 * 60_000)

    const firstUse = await request(app)
      .post('/api/auth/reset-password')
      .send({
        token: 'valid-raw-token',
        newPassword: 'ResetPassword9',
        confirmPassword: 'ResetPassword9',
      })
    expect(firstUse.status).toBe(200)

    // Reuse must fail
    const secondUse = await request(app)
      .post('/api/auth/reset-password')
      .send({
        token: 'valid-raw-token',
        newPassword: 'AnotherPassword9',
        confirmPassword: 'AnotherPassword9',
      })
    expect(secondUse.status).toBe(400)
  })

  it('blocks customer from accessing admin-only route with 403', async () => {
    const reg = await request(app).post('/api/auth/register').send(validRegistration)
    const cookie = reg.headers['set-cookie']

    const res = await request(roleTestApp)
      .get('/admin-only')
      .set('Cookie', cookie)

    expect(res.status).toBe(403)
    expect(res.body.success).toBe(false)
  })

  it('clears authentication cookie on logout', async () => {
    const res = await request(app).post('/api/auth/logout')

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    const cookies = res.headers['set-cookie'] || []
    expect(cookies.some((c) => c.startsWith('aureva_token=;'))).toBe(true)
  })
})
