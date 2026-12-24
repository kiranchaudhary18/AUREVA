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

export const categoryQuerySchema = z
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
    parentCategory: z
      .string()
      .trim()
      .max(100, 'Parent category filter cannot exceed 100 characters')
      .optional(),
    isActive: z
      .enum(['true', 'false'])
      .transform((val) => val === 'true')
      .optional(),
    sort: z
      .enum(['display-order', 'name-asc', 'name-desc', 'newest'])
      .optional()
      .default('display-order'),
  })
  .strip()

export const createCategorySchema = z
  .object({
    name: z
      .string({ required_error: 'Category name is required' })
      .trim()
      .min(2, 'Category name must be at least 2 characters')
      .max(80, 'Category name cannot exceed 80 characters'),
    slug: z
      .string({ required_error: 'Category slug is required' })
      .trim()
      .toLowerCase()
      .regex(
        SLUG_REGEX,
        'Slug must contain lowercase letters, numbers, and hyphens only',
      ),
    description: z.string().trim().max(600).optional().default(''),
    image: optionalImageSchema.optional().default(''),
    parentCategory: z
      .string()
      .trim()
      .regex(OBJECT_ID_REGEX, 'parentCategory must be a valid MongoDB ObjectId')
      .nullable()
      .optional()
      .default(null),
    displayOrder: z
      .number({ invalid_type_error: 'displayOrder must be a number' })
      .int('displayOrder must be an integer')
      .min(0, 'displayOrder cannot be negative')
      .optional()
      .default(0),
    isActive: z.boolean().optional().default(true),
    metaTitle: z.string().trim().max(160).optional().default(''),
    metaDescription: z.string().trim().max(320).optional().default(''),
  })
  .strip()

export const updateCategorySchema = createCategorySchema
  .partial()
  .strip()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one category field to update',
  })
