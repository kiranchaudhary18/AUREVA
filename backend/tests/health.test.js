import request from 'supertest'
import { describe, expect, it } from 'vitest'
import app from '../src/app.js'

describe('AUREVA Backend Health & Error Handling', () => {
  it('GET /api/health returns 200 and service status', async () => {
    const response = await request(app).get('/api/health')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      success: true,
      message: 'AUREVA API is running',
      environment: 'test',
    })
  })

  it('returns 404 JSON for unknown routes', async () => {
    const response = await request(app).get('/api/does-not-exist')

    expect(response.status).toBe(404)
    expect(response.body.success).toBe(false)
    expect(response.body.message).toContain('Route not found')
  })

  it('allows configured frontend CORS origin', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173')

    expect(response.status).toBe(200)
    expect(response.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173',
    )
  })

  it('blocks unconfigured CORS origin with 403', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'https://unauthorized-example.com')

    expect(response.status).toBe(403)
    expect(response.body.success).toBe(false)
  })
})
