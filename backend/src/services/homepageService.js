import mongoose from 'mongoose'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Category from '../models/Category.js'
import Collection from '../models/Collection.js'
import Homepage from '../models/Homepage.js'
import Product from '../models/Product.js'
import { ApiError } from '../utils/ApiError.js'

const HOTSPOT_POPULATE = [
  {
    path: 'hotspots.product',
    select: 'name slug thumbnail price compareAtPrice isActive',
  },
  {
    path: 'hotspots.category',
    select: 'name slug image isActive',
  },
  {
    path: 'hotspots.collection',
    select: 'name slug thumbnail isActive',
  },
]

function serializeActiveRef(ref, extraFields) {
  if (!ref) return null
  if (typeof ref === 'object' && ref._id) {
    // Never expose inactive products, categories, or collections publicly
    if (ref.isActive === false) return null
    const out = { id: String(ref._id), name: ref.name, slug: ref.slug }
    for (const key of extraFields) {
      if (ref[key] !== undefined) out[key] = ref[key]
    }
    return out
  }
  return { id: String(ref) }
}

export function serializeHotspot(spot, { includeInactive = false } = {}) {
  const obj = typeof spot.toObject === 'function' ? spot.toObject() : spot
  if (!includeInactive && obj.isActive === false) return null

  const product = serializeActiveRef(obj.product, ['thumbnail', 'price', 'compareAtPrice'])
  const category = serializeActiveRef(obj.category, ['image'])
  const collection = serializeActiveRef(obj.collection, ['thumbnail'])

  return {
    hotspotId: obj.hotspotId,
    furnitureName: obj.furnitureName,
    furnitureType: obj.furnitureType || '',
    tagline: obj.tagline || '',
    x: obj.xPosition,
    y: obj.yPosition,
    product,
    category,
    collection,
    destinationUrl: obj.destinationUrl || '',
    thumbnail: obj.thumbnail || product?.thumbnail || '',
    active: Boolean(obj.isActive),
    displayOrder: obj.displayOrder ?? 0,
  }
}

function sortHotspots(spots) {
  return [...spots].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
}

export function serializeSection(doc, { includeInactiveHotspots = false } = {}) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  const hotspots = sortHotspots(obj.hotspots || [])
    .map((spot) =>
      serializeHotspot(spot, { includeInactive: includeInactiveHotspots }),
    )
    .filter(Boolean)

  return {
    id: String(obj._id),
    sectionKey: obj.sectionId,
    sectionType: obj.sectionType,
    title: obj.title || '',
    subtitle: obj.subtitle || '',
    description: obj.description || '',
    desktopImage: obj.image || '',
    mobileImage: obj.mobileImage || '',
    ctaText: obj.ctaText || '',
    ctaDestination: obj.ctaDestination || '',
    displayOrder: obj.displayOrder ?? 0,
    isActive: Boolean(obj.isActive),
    hotspots,
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
  }
}

export async function getHomepageContent() {
  const docs = await Homepage.find({ isActive: true })
    .populate(HOTSPOT_POPULATE)
    .sort({ displayOrder: 1, createdAt: 1 })

  return docs.map((doc) => serializeSection(doc))
}

export async function getHomepageSectionByKey(sectionKey) {
  const normalizedKey = String(sectionKey || '').trim().toLowerCase()
  const doc = await Homepage.findOne({
    sectionId: normalizedKey,
    isActive: true,
  }).populate(HOTSPOT_POPULATE)

  if (!doc) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Homepage section not found')
  }

  return serializeSection(doc)
}

export async function getActiveHotspots({ sectionKey } = {}) {
  const filter = { isActive: true }
  if (sectionKey) {
    filter.sectionId = String(sectionKey).trim().toLowerCase()
  }

  const sections = await Homepage.find(filter)
    .populate(HOTSPOT_POPULATE)
    .sort({ displayOrder: 1, createdAt: 1 })

  const hotspots = []
  for (const section of sections) {
    const orderedSpots = sortHotspots(section.hotspots || [])
    for (const spot of orderedSpots) {
      const serialized = serializeHotspot(spot)
      if (!serialized) continue
      hotspots.push({
        ...serialized,
        section: {
          id: String(section._id),
          sectionKey: section.sectionId,
          sectionType: section.sectionType,
          title: section.title || '',
          desktopImage: section.image || '',
        },
      })
    }
  }

  return hotspots
}

async function assertActiveReferences({ product, category, collection }) {
  if (product) {
    const doc = await Product.findOne({ _id: product, isActive: true }).select('_id')
    if (!doc) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        'Referenced product does not exist or is inactive',
      )
    }
  }
  if (category) {
    const doc = await Category.findOne({ _id: category, isActive: true }).select('_id')
    if (!doc) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        'Referenced category does not exist or is inactive',
      )
    }
  }
  if (collection) {
    const doc = await Collection.findOne({ _id: collection, isActive: true }).select('_id')
    if (!doc) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        'Referenced collection does not exist or is inactive',
      )
    }
  }
}

export async function createHomepageSection(payload) {
  const existing = await Homepage.findOne({ sectionId: payload.sectionKey }).select('_id')
  if (existing) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      'A homepage section with this sectionKey already exists',
    )
  }

  const created = await Homepage.create({
    sectionId: payload.sectionKey,
    sectionType: payload.sectionType,
    title: payload.title,
    subtitle: payload.subtitle,
    description: payload.description,
    image: payload.desktopImage,
    mobileImage: payload.mobileImage,
    ctaText: payload.ctaText,
    ctaDestination: payload.ctaDestination,
    displayOrder: payload.displayOrder,
    isActive: payload.isActive,
    hotspots: [],
  })

  return serializeSection(created, { includeInactiveHotspots: true })
}

export async function updateHomepageSection(id, updates) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid section ID')
  }

  const current = await Homepage.findById(id).select('_id')
  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Homepage section not found')
  }

  const dbUpdates = {}
  if (updates.sectionKey !== undefined) {
    const duplicate = await Homepage.findOne({
      _id: { $ne: id },
      sectionId: updates.sectionKey,
    }).select('_id')
    if (duplicate) {
      throw new ApiError(
        HTTP_STATUS.CONFLICT,
        'Another homepage section with this sectionKey already exists',
      )
    }
    dbUpdates.sectionId = updates.sectionKey
  }
  if (updates.sectionType !== undefined) dbUpdates.sectionType = updates.sectionType
  if (updates.title !== undefined) dbUpdates.title = updates.title
  if (updates.subtitle !== undefined) dbUpdates.subtitle = updates.subtitle
  if (updates.description !== undefined) dbUpdates.description = updates.description
  if (updates.desktopImage !== undefined) dbUpdates.image = updates.desktopImage
  if (updates.mobileImage !== undefined) dbUpdates.mobileImage = updates.mobileImage
  if (updates.ctaText !== undefined) dbUpdates.ctaText = updates.ctaText
  if (updates.ctaDestination !== undefined) dbUpdates.ctaDestination = updates.ctaDestination
  if (updates.displayOrder !== undefined) dbUpdates.displayOrder = updates.displayOrder
  if (updates.isActive !== undefined) dbUpdates.isActive = updates.isActive

  const updated = await Homepage.findByIdAndUpdate(
    id,
    { $set: dbUpdates },
    { new: true, runValidators: true },
  ).populate(HOTSPOT_POPULATE)

  return serializeSection(updated, { includeInactiveHotspots: true })
}

export async function deactivateHomepageSection(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid section ID')
  }

  const updated = await Homepage.findByIdAndUpdate(
    id,
    { $set: { isActive: false } },
    { new: true },
  ).populate(HOTSPOT_POPULATE)

  if (!updated) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Homepage section not found')
  }

  return serializeSection(updated, { includeInactiveHotspots: true })
}

export async function addHotspotToSection(sectionId, payload) {
  if (!mongoose.Types.ObjectId.isValid(sectionId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid section ID')
  }

  const section = await Homepage.findById(sectionId)
  if (!section) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Homepage section not found')
  }

  const duplicate = (section.hotspots || []).some(
    (spot) => spot.hotspotId === payload.hotspotId,
  )
  if (duplicate) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      'A hotspot with this hotspotId already exists in this section',
    )
  }

  await assertActiveReferences({
    product: payload.product,
    category: payload.category,
    collection: payload.collection,
  })

  section.hotspots.push({
    hotspotId: payload.hotspotId,
    furnitureName: payload.furnitureName,
    furnitureType: payload.furnitureType,
    tagline: payload.tagline,
    xPosition: payload.x,
    yPosition: payload.y,
    product: payload.product || null,
    category: payload.category || null,
    collection: payload.collection || null,
    destinationUrl: payload.destinationUrl,
    thumbnail: payload.thumbnail,
    isActive: payload.active,
    displayOrder: payload.displayOrder,
  })

  await section.save()
  const populated = await Homepage.findById(section._id).populate(HOTSPOT_POPULATE)
  return serializeSection(populated || section, { includeInactiveHotspots: true })
}

export async function updateHotspotInSection(sectionId, hotspotId, updates) {
  if (!mongoose.Types.ObjectId.isValid(sectionId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid section ID')
  }

  const section = await Homepage.findById(sectionId)
  if (!section) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Homepage section not found')
  }

  const normalizedSpotId = String(hotspotId || '').trim().toLowerCase()
  const target = (section.hotspots || []).find(
    (spot) => spot.hotspotId === normalizedSpotId,
  )
  if (!target) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Hotspot not found in this section')
  }

  await assertActiveReferences({
    product: updates.product,
    category: updates.category,
    collection: updates.collection,
  })

  if (updates.furnitureName !== undefined) target.furnitureName = updates.furnitureName
  if (updates.furnitureType !== undefined) target.furnitureType = updates.furnitureType
  if (updates.tagline !== undefined) target.tagline = updates.tagline
  if (updates.x !== undefined) target.xPosition = updates.x
  if (updates.y !== undefined) target.yPosition = updates.y
  if (updates.product !== undefined) target.product = updates.product
  if (updates.category !== undefined) target.category = updates.category
  if (updates.collection !== undefined) target.collection = updates.collection
  if (updates.destinationUrl !== undefined) target.destinationUrl = updates.destinationUrl
  if (updates.thumbnail !== undefined) target.thumbnail = updates.thumbnail
  if (updates.active !== undefined) target.isActive = updates.active
  if (updates.displayOrder !== undefined) target.displayOrder = updates.displayOrder

  await section.save()
  const populated = await Homepage.findById(section._id).populate(HOTSPOT_POPULATE)
  return serializeSection(populated || section, { includeInactiveHotspots: true })
}

export async function deactivateHotspotInSection(sectionId, hotspotId) {
  if (!mongoose.Types.ObjectId.isValid(sectionId)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid section ID')
  }

  const section = await Homepage.findById(sectionId)
  if (!section) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Homepage section not found')
  }

  const normalizedSpotId = String(hotspotId || '').trim().toLowerCase()
  const target = (section.hotspots || []).find(
    (spot) => spot.hotspotId === normalizedSpotId,
  )
  if (!target) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Hotspot not found in this section')
  }

  // Soft-deactivate safely
  target.isActive = false
  await section.save()

  const populated = await Homepage.findById(section._id).populate(HOTSPOT_POPULATE)
  return serializeSection(populated || section, { includeInactiveHotspots: true })
}
