import mongoose from 'mongoose'
import {
  CONTACT_STATUSES,
  CONTACT_STATUS_TRANSITIONS,
} from '../constants/enums.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Contact from '../models/Contact.js'
import { ApiError } from '../utils/ApiError.js'
import { sendContactNotificationEmail } from '../utils/emailUtils.js'
import { parsePagination } from '../utils/pagination.js'

function serializeAdminContact(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  return {
    id: String(obj._id),
    name: obj.name,
    email: obj.email,
    phone: obj.phone || '',
    subject: obj.subject,
    inquiryType: obj.inquiryType,
    message: obj.message,
    status: obj.status,
    statusNote: obj.statusNote || '',
    statusUpdatedAt: obj.statusUpdatedAt || null,
    statusUpdatedBy: obj.statusUpdatedBy ? String(obj.statusUpdatedBy) : null,
    resolvedAt: obj.resolvedAt || null,
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
  }
}

function buildContactPagination({ page, limit, total }) {
  const totalMessages = Math.max(0, Number(total) || 0)
  const totalPages = totalMessages === 0 ? 0 : Math.ceil(totalMessages / limit)
  return {
    currentPage: page,
    limit,
    totalMessages,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1 && totalPages > 0,
  }
}

export async function submitContactMessage({
  name,
  email,
  phone = '',
  subject,
  inquiryType = 'General Inquiry',
  message,
  website = '',
}) {
  // Honeypot spam protection: real users never fill hidden `website` field
  if (website && website.trim().length > 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Unable to process your submission. Please try again.',
    )
  }

  const created = await Contact.create({
    name,
    email,
    phone,
    subject,
    inquiryType,
    message,
    status: CONTACT_STATUSES.PENDING,
  })

  // Notification email is strictly best-effort — never fail saved inquiry
  try {
    await sendContactNotificationEmail({
      referenceId: String(created._id),
      name: created.name,
      email: created.email,
      phone: created.phone,
      subject: created.subject,
      inquiryType: created.inquiryType,
      message: created.message,
      submittedAt: created.createdAt,
    })
  } catch {
    // Intentionally swallowed to protect persisted submission
  }

  return {
    status: created.status,
    submittedAt: created.createdAt || new Date(),
  }
}

export async function listAdminContacts(query) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  const filter = {}
  if (query.status) filter.status = query.status
  if (query.inquiryType) filter.inquiryType = query.inquiryType

  const [docs, total] = await Promise.all([
    Contact.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Contact.countDocuments(filter),
  ])

  return {
    messages: docs.map(serializeAdminContact),
    pagination: buildContactPagination({ page, limit, total }),
  }
}

export async function getAdminContactById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid contact message ID')
  }
  const doc = await Contact.findById(id)
  if (!doc) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Contact message not found')
  }
  return serializeAdminContact(doc)
}

export async function updateAdminContactStatus(
  id,
  { status, note = '' },
  adminUserId,
) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid contact message ID')
  }

  const current = await Contact.findById(id)
  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Contact message not found')
  }

  if (current.status === status) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Contact message is already in "${status}" status.`,
    )
  }

  const allowedNext = CONTACT_STATUS_TRANSITIONS[current.status] || []
  if (!allowedNext.includes(status)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Cannot transition contact status from "${current.status}" to "${status}".`,
    )
  }

  const now = new Date()
  const setFields = {
    status,
    statusNote: note,
    statusUpdatedAt: now,
    statusUpdatedBy: adminUserId,
  }
  if (status === CONTACT_STATUSES.RESOLVED) {
    setFields.resolvedAt = now
  }

  const updated = await Contact.findByIdAndUpdate(
    id,
    { $set: setFields },
    { new: true, runValidators: true },
  )

  return serializeAdminContact(updated)
}
