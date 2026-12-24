import mongoose from 'mongoose'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Category from '../models/Category.js'
import Collection from '../models/Collection.js'
import Product from '../models/Product.js'
import { ApiError } from '../utils/ApiError.js'
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js'
import { serializeProduct } from './productService.js'

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function slugifyName(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function serializeCategoryRef(ref) {
  if (!ref) return null
  if (typeof ref === 'object' && ref._id) {
    return {
      id: String(ref._id),
      name: ref.name,
      slug: ref.slug,
    }
  }
  return { id: String(ref) }
}

export function serializeCollection(doc, activeProductCount = 0) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  return {
    id: String(obj._id),
    name: obj.name,
    slug: obj.slug,
    subtitle: obj.subtitle || '',
    description: obj.description || '',
    bannerImage: obj.bannerImage || '',
    thumbnail: obj.thumbnail || '',
    category: serializeCategoryRef(obj.category),
    activeProductCount,
    isFeatured: Boolean(obj.isFeatured),
    isActive: Boolean(obj.isActive),
    displayOrder: obj.displayOrder ?? 0,
    metaTitle: obj.metaTitle || '',
    metaDescription: obj.metaDescription || '',
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
  }
}

function buildCollectionSort(sortKey) {
  switch (sortKey) {
    case 'newest':
      return { createdAt: -1 }
    case 'name-asc':
      return { name: 1 }
    case 'name-desc':
      return { name: -1 }
    case 'display-order':
    default:
      return { displayOrder: 1, name: 1 }
  }
}

function buildProductSort(sortKey) {
  switch (sortKey) {
    case 'newest':
      return { createdAt: -1 }
    case 'price-low-to-high':
    case 'price-asc':
      return { price: 1, createdAt: -1 }
    case 'price-high-to-low':
    case 'price-desc':
      return { price: -1, createdAt: -1 }
    case 'rating':
      return { averageRating: -1, reviewCount: -1 }
    default:
      return null // Preserve curated collection order
  }
}

/**
 * Fetches active product IDs in a single query to compute accurate
 * activeProductCount values across multiple collections (no N+1 queries).
 */
async function getActiveProductIdSet(collectionDocs) {
  const allIds = []
  const seen = new Set()

  for (const doc of collectionDocs) {
    for (const prodId of doc.products || []) {
      const key = String(prodId)
      if (!seen.has(key)) {
        seen.add(key)
        allIds.push(prodId)
      }
    }
  }

  if (allIds.length === 0) return new Set()

  const activeProducts = await Product.find({
    _id: { $in: allIds },
    isActive: true,
  }).select('_id')

  return new Set(activeProducts.map((p) => String(p._id)))
}

function countActiveInCollection(doc, activeIdSet) {
  let count = 0
  for (const prodId of doc.products || []) {
    if (activeIdSet.has(String(prodId))) count += 1
  }
  return count
}

async function resolveCategoryFilter(value) {
  if (!value) return { found: false, id: null }
  const trimmed = String(value).trim()
  if (mongoose.Types.ObjectId.isValid(trimmed)) {
    return { found: true, id: trimmed }
  }
  const cat = await Category.findOne({
    slug: trimmed.toLowerCase(),
    isActive: true,
  }).select('_id')
  return cat ? { found: true, id: cat._id } : { found: false, id: null }
}

export async function listCollections(query) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  const filter = { isActive: true }

  if (query.category) {
    const resolved = await resolveCategoryFilter(query.category)
    if (!resolved.found) {
      return {
        collections: [],
        pagination: {
          currentPage: page,
          limit,
          totalCollections: 0,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      }
    }
    filter.category = resolved.id
  }

  if (query.isFeatured !== undefined) {
    filter.isFeatured = query.isFeatured
  }

  if (query.search) {
    const safeSearch = escapeRegex(query.search.trim())
    const pattern = { $regex: safeSearch, $options: 'i' }
    filter.$or = [{ name: pattern }, { subtitle: pattern }, { description: pattern }]
  }

  const sort = buildCollectionSort(query.sort)

  const [docs, totalCollections] = await Promise.all([
    Collection.find(filter)
      .populate({ path: 'category', select: 'name slug' })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Collection.countDocuments(filter),
  ])

  const activeIdSet = await getActiveProductIdSet(docs)
  const totalPages = totalCollections === 0 ? 0 : Math.ceil(totalCollections / limit)

  return {
    collections: docs.map((doc) =>
      serializeCollection(doc, countActiveInCollection(doc, activeIdSet)),
    ),
    pagination: {
      currentPage: page,
      limit,
      totalCollections,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0,
    },
  }
}

export async function getFeaturedCollections(limit = 6) {
  const { limit: safeLimit } = parsePagination({ page: 1, limit })
  const docs = await Collection.find({ isActive: true, isFeatured: true })
    .populate({ path: 'category', select: 'name slug' })
    .sort({ displayOrder: 1, name: 1 })
    .limit(safeLimit)

  const activeIdSet = await getActiveProductIdSet(docs)
  return docs.map((doc) =>
    serializeCollection(doc, countActiveInCollection(doc, activeIdSet)),
  )
}

export async function getCollectionBySlug(slug) {
  const normalizedSlug = String(slug || '').trim().toLowerCase()
  const doc = await Collection.findOne({
    slug: normalizedSlug,
    isActive: true,
  }).populate({ path: 'category', select: 'name slug' })

  if (!doc) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Collection not found')
  }

  const activeIdSet = await getActiveProductIdSet([doc])
  return serializeCollection(doc, countActiveInCollection(doc, activeIdSet))
}

export async function getCollectionProducts(slug, query) {
  const normalizedSlug = String(slug || '').trim().toLowerCase()
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  const collection = await Collection.findOne({
    slug: normalizedSlug,
    isActive: true,
  }).select('_id name slug products')

  if (!collection) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Collection not found')
  }

  const orderedIds = (collection.products || []).map((id) => String(id))
  if (orderedIds.length === 0) {
    return {
      collection: {
        id: String(collection._id),
        name: collection.name,
        slug: collection.slug,
      },
      products: [],
      pagination: buildPaginationMeta({ page, limit, total: 0 }),
    }
  }

  const filter = {
    _id: { $in: collection.products },
    isActive: true,
  }

  if (query.category) {
    const resolved = await resolveCategoryFilter(query.category)
    if (!resolved.found) {
      return {
        collection: {
          id: String(collection._id),
          name: collection.name,
          slug: collection.slug,
        },
        products: [],
        pagination: buildPaginationMeta({ page, limit, total: 0 }),
      }
    }
    filter.category = resolved.id
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {}
    if (query.minPrice !== undefined) filter.price.$gte = query.minPrice
    if (query.maxPrice !== undefined) filter.price.$lte = query.maxPrice
  }

  if (query.material) {
    filter.material = { $regex: escapeRegex(query.material.trim()), $options: 'i' }
  }

  if (query.color) {
    filter['availableColors.name'] = {
      $regex: escapeRegex(query.color.trim()),
      $options: 'i',
    }
  }

  if (query.availability === 'in-stock') {
    filter.stock = { $gt: 0 }
  } else if (query.availability === 'out-of-stock') {
    filter.stock = 0
  }

  if (query.search) {
    const safeSearch = escapeRegex(query.search.trim().replace(/\s+/g, ' '))
    const pattern = { $regex: safeSearch, $options: 'i' }
    filter.$or = [
      { name: pattern },
      { description: pattern },
      { sku: pattern },
      { tags: pattern },
      { material: pattern },
    ]
  }

  const explicitSort = buildProductSort(query.sort)
  const populateFields = [
    { path: 'category', select: 'name slug' },
    { path: 'subcategory', select: 'name slug' },
  ]

  let pageDocs
  let total

  if (explicitSort) {
    ;[pageDocs, total] = await Promise.all([
      Product.find(filter)
        .populate(populateFields)
        .sort(explicitSort)
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
    ])
  } else {
    // Preserve exact curated order defined in collection.products
    const allMatches = await Product.find(filter).populate(populateFields)
    const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]))
    const ordered = [...allMatches].sort(
      (a, b) => (orderMap.get(String(a._id)) ?? 0) - (orderMap.get(String(b._id)) ?? 0),
    )
    total = ordered.length
    pageDocs = ordered.slice(skip, skip + limit)
  }

  return {
    collection: {
      id: String(collection._id),
      name: collection.name,
      slug: collection.slug,
    },
    products: pageDocs.map(serializeProduct),
    pagination: buildPaginationMeta({ page, limit, total }),
  }
}

async function assertCategoryExists(categoryId) {
  if (!categoryId) return
  const exists = await Category.findById(categoryId).select('_id')
  if (!exists) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Referenced category does not exist',
    )
  }
}

async function assertProductsExist(productIds) {
  if (!Array.isArray(productIds) || productIds.length === 0) return
  const found = await Product.find({ _id: { $in: productIds } }).select('_id')
  if (found.length !== productIds.length) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'One or more referenced products do not exist',
    )
  }
}

export async function createCollection(payload) {
  const slug = payload.slug || slugifyName(payload.name)
  if (!slug) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Could not generate a valid slug from collection name',
    )
  }

  const existing = await Collection.findOne({ slug }).select('_id')
  if (existing) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      'A collection with this slug already exists',
    )
  }

  await assertCategoryExists(payload.category)
  await assertProductsExist(payload.products)

  const created = await Collection.create({ ...payload, slug })
  const populated = await Collection.findById(created._id).populate({
    path: 'category',
    select: 'name slug',
  })
  const activeIdSet = await getActiveProductIdSet([populated || created])
  return serializeCollection(
    populated || created,
    countActiveInCollection(populated || created, activeIdSet),
  )
}

export async function updateCollection(id, updates) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid collection ID')
  }

  const current = await Collection.findById(id).select('_id')
  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Collection not found')
  }

  const nextUpdates = { ...updates }
  if (nextUpdates.slug) {
    const duplicate = await Collection.findOne({
      _id: { $ne: id },
      slug: nextUpdates.slug,
    }).select('_id')
    if (duplicate) {
      throw new ApiError(
        HTTP_STATUS.CONFLICT,
        'Another collection with this slug already exists',
      )
    }
  }

  if (nextUpdates.category !== undefined) {
    await assertCategoryExists(nextUpdates.category)
  }
  if (nextUpdates.products !== undefined) {
    await assertProductsExist(nextUpdates.products)
  }

  const updated = await Collection.findByIdAndUpdate(
    id,
    { $set: nextUpdates },
    { new: true, runValidators: true },
  ).populate({ path: 'category', select: 'name slug' })

  const activeIdSet = await getActiveProductIdSet([updated])
  return serializeCollection(updated, countActiveInCollection(updated, activeIdSet))
}

export async function deactivateCollection(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid collection ID')
  }

  const updated = await Collection.findByIdAndUpdate(
    id,
    { $set: { isActive: false } },
    { new: true },
  ).populate({ path: 'category', select: 'name slug' })

  if (!updated) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Collection not found')
  }

  return serializeCollection(updated, 0)
}
