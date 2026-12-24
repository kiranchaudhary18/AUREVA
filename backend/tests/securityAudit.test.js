import express from 'express'
import mongoose from 'mongoose'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'

const { default: app } = await import('../src/app.js')
const { env, validateStartupEnv } = await import('../src/config/env.js')
const { sanitizeRequestBody } = await import('../src/middleware/sanitizeInput.js')
const { default: User } = await import('../src/models/User.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')

describe('AUREVA Step 16 – Security Audit, Hardening & Readiness Checks', () => {
  let customer
  let cookieCustomer

  beforeEach(() => {
    vi.restoreAllMocks()

    customer = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Riya',
      lastName: 'Patel',
      email: 'riya@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    cookieCustomer = `aureva_token=${signAuthToken({
      userId: customer._id,
      role: 'customer',
      tokenVersion: 0,
    })}`

    vi.spyOn(User, 'findById').mockImplementation((id) => ({
      select() {
        return this
      },
      then(resolve, reject) {
        return Promise.resolve(
          String(id) === String(customer._id) ? customer : null,
        ).then(resolve, reject)
      },
    }))
  })

  it('serves GET /api/health and reflects MongoDB readiness on GET /api/health/ready without leaking credentials', async () => {
    const liveness = await request(app).get('/api/health')
    expect(liveness.status).toBe(200)
    expect(liveness.body.success).toBe(true)
    expect(liveness.body.environment).toBe('test')
    expect(JSON.stringify(liveness.body)).not.toContain('mongodb')

    // Disconnected DB -> 503
    const origState = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState')
    Object.defineProperty(mongoose.connection, 'readyState', { value: 0, configurable: true })
    const notReady = await request(app).get('/api/health/ready')
    expect(notReady.status).toBe(503)
    expect(notReady.body.data.database).toBe('disconnected')

    // Restore descriptor
    if (origState) Object.defineProperty(mongoose.connection, 'readyState', origState)
  })

  it('sets Helmet security headers, hides X-Powered-By, and blocks unallowed CORS origins', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-attacker.example')

    expect(res.status).toBe(403)
    expect(res.headers['x-powered-by']).toBeUndefined()
    expect(res.headers['x-content-type-options']).toBe('nosniff')
  })

  it('returns 400 Bad Request for malformed JSON bodies instead of 500', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{bad-json')

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
    expect(res.body.message).toBe('Invalid JSON request body')
  })

  it('strips MongoDB operator keys ($) and prototype-pollution keys from req.body', async () => {
    const miniApp = express()
    miniApp.use(express.json())
    miniApp.use(sanitizeRequestBody)
    miniApp.post('/echo', (req, res) => res.json(req.body))

    const res = await request(miniApp)
      .post('/echo')
      .set('Content-Type', 'application/json')
      .send('{"email":{"$ne":null},"name":"Safe","__proto__":{"polluted":true},"a.b":1}')

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ email: {}, name: 'Safe' })
    expect(({}).polluted).toBeUndefined()
  })

  it('validates startup environment variables without exposing secret values', () => {
    const prevMongo = env.mongoUri
    const prevJwt = env.jwtSecret
    env.mongoUri = ''
    env.jwtSecret = 'short'

    expect(() => validateStartupEnv()).toThrow(/MONGODB_URI/)

    env.mongoUri = 'mongodb://localhost:27017/aureva_test'
    env.jwtSecret = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
    const result = validateStartupEnv()
    expect(Array.isArray(result.warnings)).toBe(true)

    env.mongoUri = prevMongo
    env.jwtSecret = prevJwt
  })

  it('enforces anonymous (401) and customer (403) barriers across all admin APIs', async () => {
    const adminEndpoints = [
      ['get', '/api/admin/orders'],
      ['get', '/api/admin/reviews'],
      ['get', '/api/admin/contact'],
      ['get', '/api/admin/newsletter'],
      ['get', '/api/admin/newsletter/stats'],
      ['post', '/api/products'],
      ['post', '/api/categories'],
      ['post', '/api/collections'],
      ['post', '/api/offers'],
      ['post', '/api/homepage/sections'],
      ['post', '/api/uploads/image'],
    ]

    for (const [method, path] of adminEndpoints) {
      const anonRes = await request(app)[method](path)
      expect(anonRes.status, `anon ${method} ${path}`).toBe(401)

      const custRes = await request(app)[method](path).set('Cookie', cookieCustomer)
      expect(custRes.status, `customer ${method} ${path}`).toBe(403)
    }
  })

  it('rejects malformed or tampered JWT cookies cleanly with 401', async () => {
    const res = await request(app)
      .get('/api/account/overview')
      .set('Cookie', 'aureva_token=not.a.valid.jwt')

    expect(res.status).toBe(401)
    expect(res.body.success).toBe(false)
  })
})
