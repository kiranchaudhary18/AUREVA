import { z } from 'zod'
import { SLUG_REGEX } from '../constants/enums.js'
import { MAX_LIMIT } from '../utils/pagination.js'

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/

const optionalImageSchema = z
  .string()
  .trim()
  .max(500, 'Image URL cannot exceed 500 characters')
  .refine(
    (value) =>
      value === '' ||
      value.startsWith('https://') ||
      value.startsWith('http://') ||
      value.startsWith('/'),
    'Image must be a valid URL or relative path',
  )

const uniqueProductIdsSchema = z
  .array(
    z
      .string()
      .trim()
      .regex(OBJECT_ID_REGEX, 'Each product reference must be a valid MongoDB ObjectId'),
  )
  .refine(
    (ids) => new Set(ids).size === ids.length,
    'Duplicate product references are not allowed in a collection',
  )

export const collectionQuerySchema = z
  .object({
    page: z.preprocess(
      (val) => (val === '' || val === undefined ? 1 : Number(val)),
      z
        .number({ invalid_type_error: 'Page must be a number' })
        .int('Page must be an integer')
        .min(1, 'Page must be at least 1'),
    ),
    limit: z.preprocess(
      (val) => (val === '' || val === undefined ? 12 : Number(val)),
      z
        .number({ invalid_type_error: 'Limit must be a number' })
        .int('Limit must be an integer')
        .min(1, 'Limit must be at least 1')
        .max(MAX_LIMIT, `Limit cannot exceed ${MAX_LIMIT}`),
    ),
    search: z
      .string()
      .trim()
      .max(100, 'Search query cannot exceed 100 characters')
      .optional(),
    category: z.string().trim().max(100).optional(),
    isFeatured: z
      .enum(['true', 'false'])
      .transform((val) => val === 'true')
      .optional(),
    sort: z
      .enum(['display-order', 'newest', 'name-asc', 'name-desc'])
      .optional()
      .default('display-order'),
  })
  .strip()

export const collectionProductsQuerySchema = z
  .object({
    page: z.preprocess(
      (val) => (val === '' || val === undefined ? 1 : Number(val)),
      z
        .number({ invalid_type_error: 'Page must be a number' })
        .int('Page must be an integer')
        .min(1, 'Page must be at least 1'),
    ),
    limit: z.preprocess(
      (val) => (val === '' || val === undefined ? 12 : Number(val)),
      z
        .number({ invalid_type_error: 'Limit must be a number' })
        .int('Limit must be an integer')
        .min(1, 'Limit must be at least 1')
        .max(MAX_LIMIT, `Limit cannot exceed ${MAX_LIMIT}`),
    ),
    search: z.string().trim().max(100).optional(),
    category: z.string().trim().max(100).optional(),
    material: z.string().trim().max(80).optional(),
    color: z.string().trim().max(60).optional(),
    minPrice: z.preprocess(
      (val) => (val === '' || val === undefined ? undefined : Number(val)),
      z.number().finite().min(0).optional(),
    ),
    maxPrice: z.preprocess(
      (val) => (val === '' || val === undefined ? undefined : Number(val)),
      z.number().finite().min(0).optional(),
    ),
    availability: z
      .enum(['all', 'in-stock', 'out-of-stock'])
      .optional()
      .default('all'),
    sort: z
      .enum([
        'curated',
        'featured',
        'newest',
        'price-low-to-high',
        'price-high-to-low',
        'price-asc',
        'price-desc',
        'rating',
      ])
      .optional()
      .default('curated'),
  })
  .strip()
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.maxPrice >= data.minPrice,
    {
      path: ['maxPrice'],
      message: 'maxPrice must be greater than or equal to minPrice',
    },
  )

export const createCollectionSchema = z
  .object({
    name: z
      .string({ required_error: 'Collection name is required' })
      .trim()
      .min(2, 'Collection name must be at least 2 characters')
      .max(120, 'Collection name cannot exceed 120 characters'),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        SLUG_REGEX,
        'Slug must contain lowercase letters, numbers, and hyphens only',
      )
      .optional(),
    subtitle: z.string().trim().max(180).optional().default(''),
    description: z.string().trim().max(2000).optional().default(''),
    bannerImage: optionalImageSchema.optional().default(''),
    thumbnail: optionalImageSchema.optional().default(''),
    products: uniqueProductIdsSchema.optional().default([]),
    category: z
      .string()
      .trim()
      .regex(OBJECT_ID_REGEX, 'category must be a valid MongoDB ObjectId')
      .nullable()
      .optional()
      .default(null),
    isFeatured: z.boolean().optional().default(false),
    isActive: z.boolean().optional().default(true),
    displayOrder: z
      .number({ invalid_type_error: 'displayOrder must be a number' })
      .int('displayOrder must be an integer')
      .min(0, 'displayOrder cannot be negative')
      .optional()
      .default(0),
    metaTitle: z.string().trim().max(160).optional().default(''),
    metaDescription: z.string().trim().max(320).optional().default(''),
  })
  .strip()

export const updateCollectionSchema = createCollectionSchema
  .partial()
  .strip()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one collection field to update',
  })
