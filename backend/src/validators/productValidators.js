import { z } from 'zod'
import { SLUG_REGEX } from '../constants/enums.js'
import { MAX_LIMIT } from '../utils/pagination.js'

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/

const optionalBooleanString = z
  .enum(['true', 'false'])
  .transform((val) => val === 'true')
  .optional()

const optionalPositiveNumber = z
  .preprocess(
    (val) => (val === '' || val === undefined ? undefined : Number(val)),
    z
      .number({ invalid_type_error: 'Must be a valid number' })
      .finite('Must be a finite number')
      .min(0, 'Value cannot be negative')
      .optional(),
  )

export const productQuerySchema = z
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
    subcategory: z.string().trim().max(100).optional(),
    minPrice: optionalPositiveNumber,
    maxPrice: optionalPositiveNumber,
    material: z.string().trim().max(80).optional(),
    color: z.string().trim().max(60).optional(),
    sort: z
      .enum([
        'featured',
        'newest',
        'price-low-to-high',
        'price-high-to-low',
        'price-asc',
        'price-desc',
        'rating',
      ])
      .optional()
      .default('featured'),
    availability: z
      .enum(['all', 'in-stock', 'out-of-stock'])
      .optional()
      .default('all'),
    rating: z.preprocess(
      (val) => (val === '' || val === undefined ? undefined : Number(val)),
      z
        .number({ invalid_type_error: 'Rating must be a number' })
        .min(0, 'Rating cannot be negative')
        .max(5, 'Rating cannot exceed 5')
        .optional(),
    ),
    isFeatured: optionalBooleanString,
    isNewArrival: optionalBooleanString,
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

export const listLimitQuerySchema = z
  .object({
    limit: z.preprocess(
      (val) => (val === '' || val === undefined ? undefined : Number(val)),
      z
        .number({ invalid_type_error: 'Limit must be a number' })
        .int('Limit must be an integer')
        .min(1, 'Limit must be at least 1')
        .max(MAX_LIMIT, `Limit cannot exceed ${MAX_LIMIT}`)
        .optional(),
    ),
  })
  .strip()

const colorOptionSchema = z.object({
  name: z.string().trim().min(1, 'Color name is required').max(60),
  hex: z.string().trim().max(20).optional().default(''),
  image: z.string().trim().max(500).optional().default(''),
})

const specificationSchema = z.object({
  label: z.string().trim().min(1, 'Specification label is required').max(80),
  value: z.string().trim().min(1, 'Specification value is required').max(240),
})

const dimensionsSchema = z.object({
  width: z.number().finite().min(0).nullable().optional(),
  depth: z.number().finite().min(0).nullable().optional(),
  height: z.number().finite().min(0).nullable().optional(),
  weight: z.number().finite().min(0).nullable().optional(),
  unit: z.string().trim().max(16).optional().default('cm'),
  display: z.string().trim().max(120).optional().default(''),
})

const variantSchema = z.object({
  sku: z.string().trim().max(64).optional().default(''),
  color: z.string().trim().max(60).optional().default(''),
  material: z.string().trim().max(80).optional().default(''),
  size: z.string().trim().max(60).optional().default(''),
  priceDelta: z.number().finite().optional().default(0),
  stock: z.number().int('Variant stock must be an integer').min(0).optional().default(0),
  image: z.string().trim().max(500).optional().default(''),
})

export const createProductSchema = z
  .object({
    name: z
      .string({ required_error: 'Product name is required' })
      .trim()
      .min(2, 'Product name must be at least 2 characters')
      .max(160, 'Product name cannot exceed 160 characters'),
    slug: z
      .string({ required_error: 'Product slug is required' })
      .trim()
      .toLowerCase()
      .regex(SLUG_REGEX, 'Slug must contain lowercase letters, numbers, and hyphens only'),
    description: z
      .string({ required_error: 'Product description is required' })
      .trim()
      .min(10, 'Description must be at least 10 characters'),
    shortDescription: z.string().trim().max(400).optional().default(''),
    category: z
      .string({ required_error: 'Category reference is required' })
      .trim()
      .regex(OBJECT_ID_REGEX, 'Category must be a valid MongoDB ObjectId'),
    subcategory: z
      .string()
      .trim()
      .regex(OBJECT_ID_REGEX, 'Subcategory must be a valid MongoDB ObjectId')
      .nullable()
      .optional()
      .default(null),
    images: z.array(z.string().trim().min(1).max(500)).optional().default([]),
    thumbnail: z.string().trim().max(500).optional().default(''),
    price: z
      .number({ required_error: 'Product price is required' })
      .finite('Price must be a valid number')
      .min(0, 'Price cannot be negative'),
    compareAtPrice: z
      .number()
      .finite('Compare-at price must be a valid number')
      .min(0, 'Compare-at price cannot be negative')
      .nullable()
      .optional()
      .default(null),
    sku: z
      .string({ required_error: 'Product SKU is required' })
      .trim()
      .toUpperCase()
      .min(2, 'SKU must be at least 2 characters')
      .max(64, 'SKU cannot exceed 64 characters'),
    stock: z
      .number({ required_error: 'Stock quantity is required' })
      .int('Stock must be a whole number')
      .min(0, 'Stock cannot be negative'),
    material: z.string().trim().max(160).optional().default(''),
    availableColors: z.array(colorOptionSchema).optional().default([]),
    dimensions: dimensionsSchema.optional(),
    specifications: z.array(specificationSchema).optional().default([]),
    highlights: z.array(z.string().trim().min(1).max(200)).optional().default([]),
    variants: z.array(variantSchema).optional().default([]),
    isFeatured: z.boolean().optional().default(false),
    isNewArrival: z.boolean().optional().default(false),
    isActive: z.boolean().optional().default(true),
    tags: z.array(z.string().trim().min(1).max(60)).optional().default([]),
    metaTitle: z.string().trim().max(160).optional().default(''),
    metaDescription: z.string().trim().max(320).optional().default(''),
  })
  .strip()

export const updateProductSchema = createProductSchema
  .partial()
  .strip()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one product field to update',
  })
