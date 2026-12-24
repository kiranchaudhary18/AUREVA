import mongoose from 'mongoose'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.JWT_SECRET = 'test_only_aureva_jwt_secret_minimum_32_characters_long'
process.env.NODE_ENV = 'test'

const { default: app } = await import('../src/app.js')
const { default: Address } = await import('../src/models/Address.js')
const { default: User } = await import('../src/models/User.js')
const { buildAddressSnapshot } = await import('../src/services/addressService.js')
const { signAuthToken } = await import('../src/utils/generateToken.js')

function matchesFilter(doc, filter = {}) {
  for (const [key, condition] of Object.entries(filter)) {
    const val = doc[key]
    if (
      condition &&
      typeof condition === 'object' &&
      !(condition instanceof mongoose.Types.ObjectId)
    ) {
      if ('$ne' in condition && String(val) === String(condition.$ne)) return false
      continue
    }
    if (String(val) !== String(condition)) return false
  }
  return true
}

describe('AUREVA User Address Management APIs', () => {
  let addresses
  let userA
  let userB
  let cookieA
  let cookieB
  let timeSeq

  beforeEach(() => {
    vi.restoreAllMocks()
    addresses = []
    timeSeq = 1

    userA = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Kavya',
      lastName: 'Menon',
      email: 'kavya@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }
    userB = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Siddharth',
      lastName: 'Iyer',
      email: 'sid@example.com',
      role: 'customer',
      isActive: true,
      tokenVersion: 0,
    }

    cookieA = `aureva_token=${signAuthToken({ userId: userA._id, role: 'customer', tokenVersion: 0 })}`
    cookieB = `aureva_token=${signAuthToken({ userId: userB._id, role: 'customer', tokenVersion: 0 })}`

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

    vi.spyOn(Address, 'countDocuments').mockImplementation(async (filter) => {
      return addresses.filter((a) => matchesFilter(a, filter)).length
    })

    vi.spyOn(Address, 'find').mockImplementation((filter) => {
      let sortObj = null
      const chain = {
        sort(s) {
          sortObj = s
          return chain
        },
        then(resolve, reject) {
          let result = addresses.filter((a) => matchesFilter(a, filter))
          if (sortObj) {
            result = [...result].sort((a, b) => {
              if (sortObj.isDefault) {
                const diff = Number(Boolean(b.isDefault)) - Number(Boolean(a.isDefault))
                if (diff !== 0) return diff
              }
              return b.createdAt.getTime() - a.createdAt.getTime()
            })
          }
          return Promise.resolve(result).then(resolve, reject)
        },
      }
      return chain
    })

    vi.spyOn(Address, 'findOne').mockImplementation(async (filter) => {
      return addresses.find((a) => matchesFilter(a, filter)) || null
    })

    vi.spyOn(Address, 'create').mockImplementation(async (payload, options) => {
      if (options !== undefined && !Array.isArray(payload)) {
        throw new Error('Mongoose requires docs array when options are passed to Model.create()')
      }
      const docs = Array.isArray(payload) ? payload : [payload]
      const createdDocs = docs.map((doc) => {
        const created = {
          ...doc,
          _id: new mongoose.Types.ObjectId(),
          createdAt: new Date(Date.now() + timeSeq++ * 1000),
          updatedAt: new Date(),
        }
        addresses.push(created)
        return created
      })
      return Array.isArray(payload) ? createdDocs : createdDocs[0]
    })

    vi.spyOn(Address, 'updateMany').mockImplementation(async (filter, updateObj) => {
      for (let i = 0; i < addresses.length; i += 1) {
        if (matchesFilter(addresses[i], filter)) {
          addresses[i] = { ...addresses[i], ...(updateObj.$set || {}) }
        }
      }
    })

    vi.spyOn(Address, 'findOneAndUpdate').mockImplementation(async (filter, updateObj) => {
      const idx = addresses.findIndex((a) => matchesFilter(a, filter))
      if (idx === -1) return null
      addresses[idx] = {
        ...addresses[idx],
        ...(updateObj.$set || {}),
        updatedAt: new Date(),
      }
      return addresses[idx]
    })

    vi.spyOn(Address, 'findOneAndDelete').mockImplementation(async (filter) => {
      const idx = addresses.findIndex((a) => matchesFilter(a, filter))
      if (idx === -1) return null
      const [removed] = addresses.splice(idx, 1)
      return removed
    })
  })

  const homePayload = {
    fullName: 'Kavya Menon',
    phone: '+91 98765 43210',
    addressLine1: '14 Palm Avenue',
    addressLine2: 'Apt 4B',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400001',
    country: 'India',
    addressType: 'Home',
  }

  const workPayload = {
    fullName: 'Kavya Menon',
    phone: '+91 98765 43210',
    addressLine1: '88 Design Tower',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560001',
    country: 'India',
    addressType: 'work',
  }

  it('rejects unauthenticated requests to all address endpoints with 401', async () => {
    expect((await request(app).get('/api/addresses')).status).toBe(401)
    expect((await request(app).post('/api/addresses').send(homePayload)).status).toBe(401)
    expect((await request(app).delete(`/api/addresses/${new mongoose.Types.ObjectId()}`)).status).toBe(401)
  })

  it('fetches empty list, auto-sets first address as default, and keeps only one default', async () => {
    const empty = await request(app).get('/api/addresses').set('Cookie', cookieA)
    expect(empty.status).toBe(200)
    expect(empty.body.data.addresses).toEqual([])

    const first = await request(app)
      .post('/api/addresses')
      .set('Cookie', cookieA)
      .send({ ...homePayload, userId: String(userB._id) }) // Ignored!
    expect(first.status).toBe(201)
    expect(first.body.data.address.isDefault).toBe(true)
    expect(first.body.data.address.addressType).toBe('home')

    const second = await request(app)
      .post('/api/addresses')
      .set('Cookie', cookieA)
      .send({ ...workPayload, isDefault: true })
    expect(second.status).toBe(201)
    expect(second.body.data.address.isDefault).toBe(true)

    const list = await request(app).get('/api/addresses').set('Cookie', cookieA)
    expect(list.body.data.addresses).toHaveLength(2)
    // Default address must be returned FIRST
    expect(list.body.data.addresses[0].id).toBe(second.body.data.address.id)
    expect(list.body.data.addresses.filter((a) => a.isDefault)).toHaveLength(1)
  })

  it('updates address, switches default via /default, and preserves snapshot independence', async () => {
    const first = await request(app).post('/api/addresses').set('Cookie', cookieA).send(homePayload)
    const second = await request(app).post('/api/addresses').set('Cookie', cookieA).send(workPayload)
    const id1 = first.body.data.address.id
    const id2 = second.body.data.address.id

    const snapshot = buildAddressSnapshot(first.body.data.address)

    const updated = await request(app)
      .patch(`/api/addresses/${id1}`)
      .set('Cookie', cookieA)
      .send({ city: 'Pune' })
    expect(updated.status).toBe(200)
    expect(updated.body.data.address.city).toBe('Pune')
    expect(updated.body.data.address.isDefault).toBe(true)
    // Snapshot remains immutable
    expect(snapshot.city).toBe('Mumbai')

    const switched = await request(app)
      .patch(`/api/addresses/${id2}/default`)
      .set('Cookie', cookieA)
    expect(switched.status).toBe(200)
    expect(switched.body.data.address.isDefault).toBe(true)

    const list = await request(app).get('/api/addresses').set('Cookie', cookieA)
    expect(list.body.data.addresses.filter((a) => a.isDefault)).toHaveLength(1)
    expect(list.body.data.addresses[0].id).toBe(id2)
  })

  it('promotes another address when default is deleted and returns empty list when last removed', async () => {
    const first = await request(app).post('/api/addresses').set('Cookie', cookieA).send(homePayload)
    const second = await request(app).post('/api/addresses').set('Cookie', cookieA).send(workPayload)
    const id1 = first.body.data.address.id
    const id2 = second.body.data.address.id

    const afterDeleteDefault = await request(app)
      .delete(`/api/addresses/${id1}`)
      .set('Cookie', cookieA)
    expect(afterDeleteDefault.status).toBe(200)
    expect(afterDeleteDefault.body.data.addresses).toHaveLength(1)
    expect(afterDeleteDefault.body.data.addresses[0].id).toBe(id2)
    expect(afterDeleteDefault.body.data.addresses[0].isDefault).toBe(true)

    const afterDeleteLast = await request(app)
      .delete(`/api/addresses/${id2}`)
      .set('Cookie', cookieA)
    expect(afterDeleteLast.status).toBe(200)
    expect(afterDeleteLast.body.data.addresses).toEqual([])
  })

  it('prevents cross-user access and validates phone, country-aware postal codes, and ObjectIds', async () => {
    const created = await request(app).post('/api/addresses').set('Cookie', cookieA).send(homePayload)
    const addrId = created.body.data.address.id

    expect((await request(app).get(`/api/addresses/${addrId}`).set('Cookie', cookieB)).status).toBe(404)
    expect(
      (await request(app).patch(`/api/addresses/${addrId}`).set('Cookie', cookieB).send({ city: 'Xyz' })).status,
    ).toBe(404)
    expect(
      (await request(app).patch(`/api/addresses/${addrId}/default`).set('Cookie', cookieB)).status,
    ).toBe(404)
    expect((await request(app).delete(`/api/addresses/${addrId}`).set('Cookie', cookieB)).status).toBe(404)

    expect((await request(app).get('/api/addresses/not-an-id').set('Cookie', cookieA)).status).toBe(400)

    const badPhone = await request(app)
      .post('/api/addresses')
      .set('Cookie', cookieA)
      .send({ ...homePayload, phone: 'abc' })
    expect(badPhone.status).toBe(400)

    const badIndiaPin = await request(app)
      .post('/api/addresses')
      .set('Cookie', cookieA)
      .send({ ...homePayload, postalCode: '00123' })
    expect(badIndiaPin.status).toBe(400)

    // International postal code allowed cleanly for non-India country
    const intlOk = await request(app)
      .post('/api/addresses')
      .set('Cookie', cookieA)
      .send({ ...homePayload, country: 'United Kingdom', postalCode: 'SW1A 1AA' })
    expect(intlOk.status).toBe(201)
  })
})
