import Newsletter from '../models/Newsletter.js'
import { parsePagination } from '../utils/pagination.js'

const GENERIC_SUBSCRIBE_MESSAGE =
  'Thank you. If this email is eligible, you will receive AUREVA journal updates and collection news.'

const GENERIC_UNSUBSCRIBE_MESSAGE =
  'Your request has been processed. If this email was subscribed, it has been unsubscribed from AUREVA updates.'

function serializeSubscriber(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  return {
    id: String(obj._id),
    email: obj.email,
    isSubscribed: Boolean(obj.isSubscribed),
    subscribedAt: obj.subscribedAt || null,
    unsubscribedAt: obj.unsubscribedAt || null,
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
  }
}

/**
 * Always returns the same generic message so callers cannot enumerate whether
 * an email address already exists in the subscriber list.
 */
export async function subscribeToNewsletter({ email }) {
  const normalizedEmail = String(email).trim().toLowerCase()
  const now = new Date()

  const existing = await Newsletter.findOne({ email: normalizedEmail })

  if (!existing) {
    try {
      await Newsletter.create({
        email: normalizedEmail,
        isSubscribed: true,
        subscribedAt: now,
        unsubscribedAt: null,
      })
    } catch (err) {
      // Ignore concurrent duplicate key races cleanly without leaking existence
      if (err?.code !== 11000) throw err
    }
  } else if (!existing.isSubscribed) {
    await Newsletter.findOneAndUpdate(
      { _id: existing._id },
      {
        $set: {
          isSubscribed: true,
          subscribedAt: now,
          unsubscribedAt: null,
        },
      },
      { new: true },
    )
  }

  return { message: GENERIC_SUBSCRIBE_MESSAGE }
}

/**
 * Marks an existing subscription inactive and records unsubscribe timestamp.
 * Always returns a generic message to avoid revealing subscriber status.
 */
export async function unsubscribeFromNewsletter({ email }) {
  const normalizedEmail = String(email).trim().toLowerCase()
  const existing = await Newsletter.findOne({ email: normalizedEmail })

  if (existing && existing.isSubscribed) {
    await Newsletter.findOneAndUpdate(
      { _id: existing._id },
      {
        $set: {
          isSubscribed: false,
          unsubscribedAt: new Date(),
        },
      },
      { new: true },
    )
  }

  return { message: GENERIC_UNSUBSCRIBE_MESSAGE }
}

export async function listAdminSubscribers(query) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  const filter = {}
  if (query.status === 'active') {
    filter.isSubscribed = true
  } else if (query.status === 'unsubscribed') {
    filter.isSubscribed = false
  }

  const [docs, total] = await Promise.all([
    Newsletter.find(filter).sort({ subscribedAt: -1 }).skip(skip).limit(limit),
    Newsletter.countDocuments(filter),
  ])

  const totalSubscribers = Math.max(0, Number(total) || 0)
  const totalPages =
    totalSubscribers === 0 ? 0 : Math.ceil(totalSubscribers / limit)

  return {
    subscribers: docs.map(serializeSubscriber),
    pagination: {
      currentPage: page,
      limit,
      totalSubscribers,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0,
    },
  }
}

export async function getAdminNewsletterStats() {
  const [totalSubscribers, activeSubscribers] = await Promise.all([
    Newsletter.countDocuments({}),
    Newsletter.countDocuments({ isSubscribed: true }),
  ])

  return {
    totalSubscribers,
    activeSubscribers,
    unsubscribedCount: Math.max(0, totalSubscribers - activeSubscribers),
  }
}
