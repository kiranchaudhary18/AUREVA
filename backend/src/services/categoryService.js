import mongoose from 'mongoose'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import Category from '../models/Category.js'
import Product from '../models/Product.js'
import { ApiError } from '../utils/ApiError.js'
import { parsePagination } from '../utils/pagination.js'
import { listProducts } from './productService.js'

const MAX_HIERARCHY_DEPTH = 10

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function serializeParentRef(ref) {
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

export function serializeCategory(doc, extras = {}) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc
  const result = {
    id: String(obj._id),
    name: obj.name,
    slug: obj.slug,
    description: obj.description || '',
    image: obj.image || '',
    parentCategory: serializeParentRef(obj.parentCategory),
    isActive: Boolean(obj.isActive),
    displayOrder: obj.displayOrder ?? 0,
    productCount: extras.productCount ?? 0,
    metaTitle: obj.metaTitle || '',
    metaDescription: obj.metaDescription || '',
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
  }

  if (extras.subcategories !== undefined) {
    result.subcategories = extras.subcategories
  }

  return result
}

function buildCategorySort(sortKey) {
  switch (sortKey) {
    case 'name-asc':
      return { name: 1 }
    case 'name-desc':
      return { name: -1 }
    case 'newest':
      return { createdAt: -1 }
    case 'display-order':
    default:
      return { displayOrder: 1, name: 1 }
  }
}

/**
 * Computes active product counts for a list of category IDs in a single
 * MongoDB aggregation call (avoids N+1 count queries).
 */
async function getProductCountsByCategoryIds(categoryIds) {
  if (!Array.isArray(categoryIds) || categoryIds.length === 0) {
    return new Map()
  }

  const counts = new Map()
  const objectIds = categoryIds.map((id) =>
    id instanceof mongoose.Types.ObjectId
      ? id
      : new mongoose.Types.ObjectId(String(id)),
  )

  const [facetResult] = await Product.aggregate([
    {
      $match: {
        isActive: true,
        $or: [
          { category: { $in: objectIds } },
          { subcategory: { $in: objectIds } },
        ],
      },
    },
    {
      $facet: {
        byCategory: [
          { $match: { category: { $in: objectIds } } },
          { $group: { _id: '$category', count: { $sum: 1 } } },
        ],
        bySubcategory: [
          { $match: { subcategory: { $in: objectIds } } },
          { $group: { _id: '$subcategory', count: { $sum: 1 } } },
        ],
      },
    },
  ])

  for (const row of facetResult?.byCategory || []) {
    const key = String(row._id)
    counts.set(key, (counts.get(key) || 0) + row.count)
  }
  for (const row of facetResult?.bySubcategory || []) {
    const key = String(row._id)
    counts.set(key, (counts.get(key) || 0) + row.count)
  }

  return counts
}

export async function listCategories(query) {
  const { page, limit, skip } = parsePagination({
    page: query.page,
    limit: query.limit,
  })

  // Public listings only expose active categories
  const filter = { isActive: true }

  if (query.parentCategory !== undefined) {
    const raw = query.parentCategory.trim()
    if (raw === 'null' || raw === 'root') {
      filter.parentCategory = null
    } else if (mongoose.Types.ObjectId.isValid(raw)) {
      filter.parentCategory = raw
    } else {
      const parentDoc = await Category.findOne({
        slug: raw.toLowerCase(),
        isActive: true,
      }).select('_id')
      if (!parentDoc) {
        return {
          categories: [],
          pagination: {
            currentPage: page,
            limit,
            totalCategories: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        }
      }
      filter.parentCategory = parentDoc._id
    }
  }

  if (query.search) {
    const safeSearch = escapeRegex(query.search.trim())
    const pattern = { $regex: safeSearch, $options: 'i' }
    filter.$or = [{ name: pattern }, { description: pattern }, { slug: pattern }]
  }

  const sort = buildCategorySort(query.sort)

  const [docs, totalCategories] = await Promise.all([
    Category.find(filter)
      .populate({ path: 'parentCategory', select: 'name slug' })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Category.countDocuments(filter),
  ])

  const countsMap = await getProductCountsByCategoryIds(docs.map((d) => d._id))
  const totalPages = totalCategories === 0 ? 0 : Math.ceil(totalCategories / limit)

  return {
    categories: docs.map((doc) =>
      serializeCategory(doc, { productCount: countsMap.get(String(doc._id)) || 0 }),
    ),
    pagination: {
      currentPage: page,
      limit,
      totalCategories,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0,
    },
  }
}

export async function getCategoryBySlug(slug) {
  const normalizedSlug = String(slug || '').trim().toLowerCase()

  const category = await Category.findOne({
    slug: normalizedSlug,
    isActive: true,
  }).populate({ path: 'parentCategory', select: 'name slug' })

  if (!category) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Category not found')
  }

  const subcategories = await Category.find({
    parentCategory: category._id,
    isActive: true,
  }).sort({ displayOrder: 1, name: 1 })

  const allIds = [category._id, ...subcategories.map((sub) => sub._id)]
  const countsMap = await getProductCountsByCategoryIds(allIds)

  return serializeCategory(category, {
    productCount: countsMap.get(String(category._id)) || 0,
    subcategories: subcategories.map((sub) =>
      serializeCategory(sub, { productCount: countsMap.get(String(sub._id)) || 0 }),
    ),
  })
}

/**
 * Reuses Step 4's productService.listProducts so filter/sort/pagination logic
 * is never duplicated.
 */
export async function getProductsByCategorySlug(slug, productQuery) {
  const normalizedSlug = String(slug || '').trim().toLowerCase()
  const category = await Category.findOne({
    slug: normalizedSlug,
    isActive: true,
  }).select('_id name slug parentCategory')

  if (!category) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Category not found')
  }

  const filterOverrides = category.parentCategory
    ? { subcategory: String(category._id) }
    : { category: String(category._id) }

  const productData = await listProducts({
    ...productQuery,
    ...filterOverrides,
  })

  return {
    category: {
      id: String(category._id),
      name: category.name,
      slug: category.slug,
    },
    ...productData,
  }
}

async function assertValidParentCategory(parentId, currentId = null) {
  if (!parentId) return

  if (currentId && String(parentId) === String(currentId)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'A category cannot be its own parent',
    )
  }

  let cursorId = parentId
  let depth = 0
  const visited = new Set()

  while (cursorId) {
    const cursorKey = String(cursorId)
    if (visited.has(cursorKey) || depth > MAX_HIERARCHY_DEPTH) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        'Circular category hierarchy detected',
      )
    }
    visited.add(cursorKey)

    if (currentId && cursorKey === String(currentId)) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        'Circular category hierarchy is not allowed',
      )
    }

    const parentDoc = await Category.findById(cursorId).select(
      '_id parentCategory',
    )
    if (!parentDoc) {
      if (depth === 0) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          'Referenced parentCategory does not exist',
        )
      }
      break
    }

    cursorId = parentDoc.parentCategory
    depth += 1
  }
}

export async function createCategory(payload) {
  if (payload.parentCategory) {
    await assertValidParentCategory(payload.parentCategory, null)
  }

  const existing = await Category.findOne({ slug: payload.slug }).select('_id')
  if (existing) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      'A category with this slug already exists',
    )
  }

  const created = await Category.create(payload)
  const populated = await Category.findById(created._id).populate({
    path: 'parentCategory',
    select: 'name slug',
  })
  return serializeCategory(populated || created)
}

export async function updateCategory(id, updates) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid category ID')
  }

  const current = await Category.findById(id).select('_id')
  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Category not found')
  }

  if (updates.parentCategory !== undefined) {
    await assertValidParentCategory(updates.parentCategory, id)
  }

  if (updates.slug) {
    const duplicate = await Category.findOne({
      _id: { $ne: id },
      slug: updates.slug,
    }).select('_id')
    if (duplicate) {
      throw new ApiError(
        HTTP_STATUS.CONFLICT,
        'Another category with this slug already exists',
      )
    }
  }

  const updated = await Category.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true },
  ).populate({ path: 'parentCategory', select: 'name slug' })

  return serializeCategory(updated)
}

/**
 * Safely deactivates a category (soft delete) only when no active products
 * or active subcategories depend on it.
 */
export async function deactivateCategory(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid category ID')
  }

  const current = await Category.findById(id).select('_id name')
  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Category not found')
  }

  const [dependentProducts, dependentSubcategories] = await Promise.all([
    Product.countDocuments({
      isActive: true,
      $or: [{ category: id }, { subcategory: id }],
    }),
    Category.countDocuments({
      isActive: true,
      parentCategory: id,
    }),
  ])

  if (dependentProducts > 0 || dependentSubcategories > 0) {
    throw new ApiError(
      HTTP_STATUS.CONFLICT,
      `Cannot deactivate category while ${dependentProducts} active product(s) and ${dependentSubcategories} active subcategory(s) depend on it. Reassign or deactivate them first.`,
    )
  }

  const updated = await Category.findByIdAndUpdate(
    id,
    { $set: { isActive: false } },
    { new: true },
  ).populate({ path: 'parentCategory', select: 'name slug' })

  return serializeCategory(updated)
}
