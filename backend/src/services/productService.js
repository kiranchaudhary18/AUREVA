import mongoose from 'mongoose'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Category from '../models/Category.js'
import Product from '../models/Product.js'
import { ApiError } from '../utils/ApiError.js'
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js'

const POPULATE_FIELDS = [
  { path: 'category', select: 'name slug' },
  { path: 'subcategory', select: 'name slug' },
]

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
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

export function serializeProduct(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  return {
    id: String(obj._id),
    name: obj.name,
    slug: obj.slug,
    description: obj.description,
    shortDescription: obj.shortDescription || '',
    category: serializeCategoryRef(obj.category),
    subcategory: serializeCategoryRef(obj.subcategory),
    images: obj.images || [],
    thumbnail: obj.thumbnail || obj.images?.[0] || '',
    price: obj.price,
    compareAtPrice: obj.compareAtPrice ?? null,
    sku: obj.sku,
    stock: obj.stock,
    inStock: obj.stock > 0,
    material: obj.material || '',
    availableColors: obj.availableColors || [],
    dimensions: obj.dimensions || {},
    specifications: obj.specifications || [],
    highlights: obj.highlights || [],
    variants: obj.variants || [],
    averageRating: obj.averageRating ?? 0,
    reviewCount: obj.reviewCount ?? 0,
    isFeatured: Boolean(obj.isFeatured),
    isNewArrival: Boolean(obj.isNewArrival),
    isActive: Boolean(obj.isActive),
    tags: obj.tags || [],
    metaTitle: obj.metaTitle || '',
    metaDescription: obj.metaDescription || '',
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
  }
}

async function resolveCategoryId(value) {
  if (!value) return { found: false, id: null }
  const trimmed = String(value).trim()
  if (mongoose.Types.ObjectId.isValid(trimmed)) {
    return { found: true, id: trimmed }
  }
  const slug = trimmed.toLowerCase()
  const cat = await Category.findOne({ slug, isActive: true }).select('_id')
  if (!cat) return { found: false, id: null }
  return { found: true, id: cat._id }
}

function buildSortObject(sortKey) {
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
    case 'featured':
    default:
      return { isFeatured: -1, createdAt: -1 }
  }
}

async function buildProductFilter(query) {
  const filter = { isActive: true }

  if (query.category) {
    const resolved = await resolveCategoryId(query.category)
    if (!resolved.found) return { empty: true, filter: null }
    filter.category = resolved.id
  }

  if (query.subcategory) {
    const resolved = await resolveCategoryId(query.subcategory)
    if (!resolved.found) return { empty: true, filter: null }
    filter.subcategory = resolved.id
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {}
    if (query.minPrice !== undefined) filter.price.$gte = query.minPrice
    if (query.maxPrice !== undefined) filter.price.$lte = query.maxPrice
  }

  if (query.material) {
    const safeMaterial = escapeRegex(query.material.trim())
    filter.material = { $regex: safeMaterial, $options: 'i' }
  }

  if (query.color) {
    const safeColor = escapeRegex(query.color.trim())
    filter['availableColors.name'] = { $regex: safeColor, $options: 'i' }
  }

  if (query.availability === 'in-stock') {
    filter.stock = { $gt: 0 }
  } else if (query.availability === 'out-of-stock') {
    filter.stock = 0
  }

  if (query.rating !== undefined) {
    filter.averageRating = { $gte: query.rating }
  }

  if (query.isFeatured !== undefined) {
    filter.isFeatured = query.isFeatured
  }

  if (query.isNewArrival !== undefined) {
    filter.isNewArrival = query.isNewArrival
  }

  if (query.search) {
    const normalizedSearch = query.search.trim().replace(/\s+/g, ' ')
    if (normalizedSearch) {
      const safeSearch = escapeRegex(normalizedSearch)
      const pattern = { $regex: safeSearch, $options: 'i' }
      filter.$or = [
        { name: pattern },
        { description: pattern },
        { sku: pattern },
        { tags: pattern },
        { material: pattern },
      ]
    }
  }

  return { empty: false, filter }
}

export async function listProducts(query) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  const { empty, filter } = await buildProductFilter(query)
  if (empty) {
    return {
      products: [],
      pagination: buildPaginationMeta({ page, limit, total: 0 }),
    }
  }

  const sort = buildSortObject(query.sort)

  const [docs, total] = await Promise.all([
    Product.find(filter)
      .populate(POPULATE_FIELDS)
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ])

  return {
    products: docs.map(serializeProduct),
    pagination: buildPaginationMeta({ page, limit, total }),
  }
}

export async function getFeaturedProducts(limit = 8) {
  const { limit: safeLimit } = parsePagination({ page: 1, limit })
  const docs = await Product.find({ isActive: true, isFeatured: true })
    .populate(POPULATE_FIELDS)
    .sort({ averageRating: -1, createdAt: -1 })
    .limit(safeLimit)

  return docs.map(serializeProduct)
}

export async function getNewArrivals(limit = 4) {
  const { limit: safeLimit } = parsePagination({ page: 1, limit })
  const docs = await Product.find({ isActive: true, isNewArrival: true })
    .populate(POPULATE_FIELDS)
    .sort({ createdAt: -1 })
    .limit(safeLimit)

  return docs.map(serializeProduct)
}

export async function getProductBySlug(slug) {
  const normalizedSlug = String(slug || '').trim().toLowerCase()
  const doc = await Product.findOne({
    slug: normalizedSlug,
    isActive: true,
  }).populate(POPULATE_FIELDS)

  if (!doc) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Product not found')
  }

  return serializeProduct(doc)
}

export async function getRelatedProducts(slug, limit = 4) {
  const normalizedSlug = String(slug || '').trim().toLowerCase()
  const { limit: safeLimit } = parsePagination({ page: 1, limit })

  const current = await Product.findOne({
    slug: normalizedSlug,
    isActive: true,
  }).select('_id category subcategory')

  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Product not found')
  }

  const orConditions = []
  if (current.category) orConditions.push({ category: current.category })
  if (current.subcategory) {
    orConditions.push({ subcategory: current.subcategory })
  }

  if (orConditions.length === 0) return []

  const docs = await Product.find({
    _id: { $ne: current._id },
    isActive: true,
    $or: orConditions,
  })
    .populate(POPULATE_FIELDS)
    .sort({ isFeatured: -1, averageRating: -1, createdAt: -1 })
    .limit(safeLimit)

  return docs.map(serializeProduct)
}

async function assertCategoryExists(categoryId, fieldLabel) {
  if (!categoryId) return
  const exists = await Category.findById(categoryId).select('_id')
  if (!exists) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Referenced ${fieldLabel} does not exist`,
    )
  }
}

export async function createProduct(payload) {
  await assertCategoryExists(payload.category, 'category')
  if (payload.subcategory) {
    await assertCategoryExists(payload.subcategory, 'subcategory')
  }

  const existingDuplicate = await Product.findOne({
    $or: [{ sku: payload.sku }, { slug: payload.slug }],
  }).select('sku slug')

  if (existingDuplicate) {
    const conflictField =
      existingDuplicate.sku === payload.sku ? 'SKU' : 'slug'
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      `A product with this ${conflictField} already exists`,
    )
  }

  const created = await Product.create(payload)
  const populated = await Product.findById(created._id).populate(POPULATE_FIELDS)
  return serializeProduct(populated || created)
}

export async function updateProduct(id, updates) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid product ID')
  }

  if (updates.category) {
    await assertCategoryExists(updates.category, 'category')
  }
  if (updates.subcategory) {
    await assertCategoryExists(updates.subcategory, 'subcategory')
  }

  if (updates.sku || updates.slug) {
    const orList = []
    if (updates.sku) orList.push({ sku: updates.sku })
    if (updates.slug) orList.push({ slug: updates.slug })
    const duplicate = await Product.findOne({
      _id: { $ne: id },
      $or: orList,
    }).select('sku slug')
    if (duplicate) {
      const conflictField =
        updates.sku && duplicate.sku === updates.sku ? 'SKU' : 'slug'
      throw new ApiError(
        HTTP_STATUS.CONFLICT,
        `Another product with this ${conflictField} already exists`,
      )
    }
  }

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true },
  ).populate(POPULATE_FIELDS)

  if (!updated) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Product not found')
  }

  return serializeProduct(updated)
}

/**
 * Soft-deletes (deactivates) a product so historical orders referencing it stay intact.
 */
export async function deactivateProduct(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid product ID')
  }

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: { isActive: false } },
    { new: true },
  ).populate(POPULATE_FIELDS)

  if (!updated) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Product not found')
  }

  return serializeProduct(updated)
}
