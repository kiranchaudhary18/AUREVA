import mongoose from 'mongoose'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Address from '../models/Address.js'
import { ApiError } from '../utils/ApiError.js'
import { isValidPostalCode } from '../validators/addressValidators.js'

export function serializeAddress(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  return {
    id: String(obj._id),
    fullName: obj.fullName,
    phone: obj.phone,
    addressLine1: obj.addressLine1,
    addressLine2: obj.addressLine2 || '',
    city: obj.city,
    state: obj.state,
    postalCode: obj.postalCode,
    country: obj.country,
    addressType: obj.addressType,
    isDefault: Boolean(obj.isDefault),
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
  }
}

/**
 * Produces an immutable address snapshot suitable for storing inside an Order
 * so later edits or deletions of saved addresses never alter past orders.
 */
export function buildAddressSnapshot(addressDoc) {
  return {
    fullName: addressDoc.fullName,
    phone: addressDoc.phone,
    addressLine1: addressDoc.addressLine1,
    addressLine2: addressDoc.addressLine2 || '',
    city: addressDoc.city,
    state: addressDoc.state,
    postalCode: addressDoc.postalCode,
    country: addressDoc.country,
  }
}

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid address ID')
  }
}

/**
 * Runs multi-document default-address swaps inside a MongoDB transaction
 * when connected to a replica set (e.g., Atlas), and safely falls back to
 * ordered atomic queries on standalone/test connections.
 */
async function executeWithOptionalTransaction(work) {
  const isConnectedReplicaSet =
    mongoose.connection.readyState === 1 &&
    mongoose.connection.client?.topology?.description?.type?.includes('ReplicaSet')

  if (!isConnectedReplicaSet) {
    return work(null)
  }

  const session = await mongoose.startSession()
  try {
    let result
    await session.withTransaction(async () => {
      result = await work(session)
    })
    return result
  } finally {
    await session.endSession()
  }
}

export async function listAddressesForUser(userId) {
  const docs = await Address.find({ user: userId }).sort({
    isDefault: -1,
    createdAt: -1,
  })
  return docs.map(serializeAddress)
}

export async function getAddressByIdForUser(userId, addressId) {
  assertValidObjectId(addressId)

  const doc = await Address.findOne({ _id: addressId, user: userId })
  if (!doc) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Address not found')
  }

  return serializeAddress(doc)
}

export async function createAddressForUser(userId, payload) {
  const existingCount = await Address.countDocuments({ user: userId })
  const shouldBeDefault = existingCount === 0 || payload.isDefault === true

  const created = await executeWithOptionalTransaction(async (session) => {
    const opts = session ? { session } : {}

    if (shouldBeDefault && existingCount > 0) {
      await Address.updateMany(
        { user: userId, isDefault: true },
        { $set: { isDefault: false } },
        opts,
      )
    }

    const doc = await Address.create(
      [
        {
          fullName: payload.fullName,
          phone: payload.phone,
          addressLine1: payload.addressLine1,
          addressLine2: payload.addressLine2 || '',
          city: payload.city,
          state: payload.state,
          postalCode: payload.postalCode,
          country: payload.country,
          addressType: payload.addressType,
          // Always derive ownership from authenticated userId — never client body
          user: userId,
          isDefault: shouldBeDefault,
        },
      ],
      opts,
    )

    return Array.isArray(doc) ? doc[0] : doc
  })

  return serializeAddress(created)
}

export async function updateAddressForUser(userId, addressId, updates) {
  assertValidObjectId(addressId)

  const current = await Address.findOne({ _id: addressId, user: userId })
  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Address not found')
  }

  // Validate country-aware postal code against merged country + postalCode values
  const effectivePostalCode = updates.postalCode ?? current.postalCode
  const effectiveCountry = updates.country ?? current.country
  if (!isValidPostalCode(effectivePostalCode, effectiveCountry)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Postal code format is invalid for the specified country',
    )
  }

  const allowedUpdates = {}
  const allowedKeys = [
    'fullName',
    'phone',
    'addressLine1',
    'addressLine2',
    'city',
    'state',
    'postalCode',
    'country',
    'addressType',
  ]
  for (const key of allowedKeys) {
    if (updates[key] !== undefined) {
      allowedUpdates[key] = updates[key]
    }
  }

  if (updates.isDefault !== undefined) {
    allowedUpdates.isDefault = updates.isDefault
  }

  const updated = await executeWithOptionalTransaction(async (session) => {
    const opts = session ? { session } : {}

    if (updates.isDefault === true) {
      await Address.updateMany(
        { user: userId, _id: { $ne: addressId }, isDefault: true },
        { $set: { isDefault: false } },
        opts,
      )
    } else if (updates.isDefault === false && current.isDefault) {
      // Keep default status if this is the user's only saved address
      const totalCount = await Address.countDocuments({ user: userId })
      if (totalCount === 1) {
        allowedUpdates.isDefault = true
      }
    }

    return Address.findOneAndUpdate(
      { _id: addressId, user: userId },
      { $set: allowedUpdates },
      { new: true, runValidators: true, ...opts },
    )
  })

  return serializeAddress(updated)
}

export async function setDefaultAddressForUser(userId, addressId) {
  assertValidObjectId(addressId)

  const target = await Address.findOne({ _id: addressId, user: userId })
  if (!target) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Address not found')
  }

  const updated = await executeWithOptionalTransaction(async (session) => {
    const opts = session ? { session } : {}

    await Address.updateMany(
      { user: userId, _id: { $ne: addressId }, isDefault: true },
      { $set: { isDefault: false } },
      opts,
    )

    return Address.findOneAndUpdate(
      { _id: addressId, user: userId },
      { $set: { isDefault: true } },
      { new: true, ...opts },
    )
  })

  return serializeAddress(updated)
}

export async function deleteAddressForUser(userId, addressId) {
  assertValidObjectId(addressId)

  const deleted = await Address.findOneAndDelete({
    _id: addressId,
    user: userId,
  })
  if (!deleted) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Address not found')
  }

  // Promote the most recent remaining address if the default address was deleted
  if (deleted.isDefault) {
    const remaining = await Address.find({ user: userId }).sort({ createdAt: -1 })
    if (remaining.length > 0) {
      await Address.findOneAndUpdate(
        { _id: remaining[0]._id, user: userId },
        { $set: { isDefault: true } },
        { new: true },
      )
    }
  }

  return listAddressesForUser(userId)
}
