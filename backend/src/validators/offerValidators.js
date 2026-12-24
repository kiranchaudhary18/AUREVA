import { z } from 'zod'
import {
  DISCOUNT_TYPES,
  DISCOUNT_TYPE_VALUES,
  OFFER_DISPLAY_FREQUENCY_VALUES,
  SLUG_REGEX,
} from '../constants/enums.js'
import { MAX_LIMIT } from '../utils/pagination.js'

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/

const optionalUrlOrPathSchema = z
  .string()
  .trim()
  .max(500, 'URL/path cannot exceed 500 characters')
  .refine(
    (value) =>
      value === '' ||
      value.startsWith('https://') ||
      value.startsWith('http://') ||
      value.startsWith('/'),
    'Must be a valid http(s) URL or relative path',
  )

const uniqueObjectIdArray = (label) =>
  z
    .array(
      z
        .string()
        .trim()
        .regex(OBJECT_ID_REGEX, `Each ${label} reference must be a valid MongoDB ObjectId`),
    )
    .refine(
      (ids) => new Set(ids).size === ids.length,
      `Duplicate ${label} references are not allowed`,
    )

const dateSchema = z.preprocess(
  (val) => (val instanceof Date ? val : typeof val === 'string' ? new Date(val) : val),
  z.date({ invalid_type_error: 'Must be a valid date' }),
)

export const offerQuerySchema = z
  .object({
    page: z.preprocess(
      (val) => (val === '' || val === undefined ? 1 : Number(val)),
      z.number().int().min(1),
    ),
    limit: z.preprocess(
      (val) => (val === '' || val === undefined ? 12 : Number(val)),
      z.number().int().min(1).max(MAX_LIMIT),
    ),
    search: z.string().trim().max(100).optional(),
    category: z.string().trim().max(100).optional(),
    product: z.string().trim().max(100).optional(),
    sort: z.enum(['priority', 'newest']).optional().default('priority'),
  })
  .strip()

export const offerProductsQuerySchema = z
  .object({
    page: z.preprocess(
      (val) => (val === '' || val === undefined ? 1 : Number(val)),
      z.number().int().min(1),
    ),
    limit: z.preprocess(
      (val) => (val === '' || val === undefined ? 12 : Number(val)),
      z.number().int().min(1).max(MAX_LIMIT),
    ),
    search: z.string().trim().max(100).optional(),
    category: z.string().trim().max(100).optional(),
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
  })
  .strip()

const baseOfferFields = {
  title: z
    .string({ required_error: 'Offer title is required' })
    .trim()
    .min(2, 'Offer title must be at least 2 characters')
    .max(140, 'Offer title cannot exceed 140 characters'),
  slug: z
    .string({ required_error: 'Offer slug is required' })
    .trim()
    .toLowerCase()
    .regex(
      SLUG_REGEX,
      'Slug must contain lowercase letters, numbers, and hyphens only',
    ),
  subtitle: z.string().trim().max(200).optional().default(''),
  description: z.string().trim().max(2000).optional().default(''),
  discountLabel: z
    .string({ required_error: 'discountLabel is required' })
    .trim()
    .min(1, 'discountLabel is required')
    .max(60, 'discountLabel cannot exceed 60 characters'),
  bannerImage: optionalUrlOrPathSchema.optional().default(''),
  thumbnail: optionalUrlOrPathSchema.optional().default(''),
  applicableProducts: uniqueObjectIdArray('product').optional().default([]),
  applicableCategories: uniqueObjectIdArray('category').optional().default([]),
  discountType: z.enum(DISCOUNT_TYPE_VALUES, {
    required_error: 'discountType is required',
  }),
  discountValue: z
    .number({ required_error: 'discountValue is required' })
    .finite('discountValue must be a valid number')
    .positive('discountValue must be greater than 0'),
  maximumDiscount: z
    .number()
    .finite()
    .min(0, 'maximumDiscount cannot be negative')
    .nullable()
    .optional()
    .default(null),
  minimumOrderAmount: z
    .number()
    .finite()
    .min(0, 'minimumOrderAmount cannot be negative')
    .optional()
    .default(0),
  startDate: dateSchema,
  endDate: dateSchema,
  isActive: z.boolean().optional().default(true),
  priority: z
    .number()
    .int('priority must be an integer')
    .min(1, 'priority must be at least 1')
    .optional()
    .default(1),
  terms: z.array(z.string().trim().min(1).max(400)).optional().default([]),
  displayFrequency: z
    .enum(OFFER_DISPLAY_FREQUENCY_VALUES)
    .optional()
    .default('page-load'),
  ctaText: z.string().trim().min(1).max(60).optional().default('Claim Offer'),
}

export const createOfferSchema = z
  .object(baseOfferFields)
  .strip()
  .refine(
    (data) =>
      data.discountType !== DISCOUNT_TYPES.PERCENTAGE ||
      data.discountValue <= 100,
    {
      path: ['discountValue'],
      message: 'Percentage discount value cannot exceed 100',
    },
  )
  .refine((data) => data.endDate.getTime() >= data.startDate.getTime(), {
    path: ['endDate'],
    message: 'endDate must be on or after startDate',
  })

export const updateOfferSchema = z
  .object(baseOfferFields)
  .partial()
  .strip()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one offer field to update',
  })
