import { z } from 'zod'
import {
  HOMEPAGE_SECTION_TYPE_VALUES,
  SLUG_REGEX,
} from '../constants/enums.js'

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

const optionalObjectIdSchema = z
  .string()
  .trim()
  .regex(OBJECT_ID_REGEX, 'Must be a valid MongoDB ObjectId')
  .nullable()
  .optional()

export const hotspotQuerySchema = z
  .object({
    sectionKey: z.string().trim().max(100).optional(),
  })
  .strip()

export const createSectionSchema = z
  .object({
    sectionKey: z
      .string({ required_error: 'sectionKey is required' })
      .trim()
      .toLowerCase()
      .regex(
        SLUG_REGEX,
        'sectionKey must contain lowercase letters, numbers, and hyphens only',
      ),
    sectionType: z
      .enum(HOMEPAGE_SECTION_TYPE_VALUES)
      .optional()
      .default('lifestyle'),
    title: z
      .string({ required_error: 'Section title is required' })
      .trim()
      .min(1, 'Section title is required')
      .max(160, 'Title cannot exceed 160 characters'),
    subtitle: z.string().trim().max(240).optional().default(''),
    description: z.string().trim().max(2000).optional().default(''),
    desktopImage: optionalUrlOrPathSchema.optional().default(''),
    mobileImage: optionalUrlOrPathSchema.optional().default(''),
    ctaText: z.string().trim().max(80).optional().default(''),
    ctaDestination: optionalUrlOrPathSchema.optional().default(''),
    displayOrder: z
      .number({ invalid_type_error: 'displayOrder must be a number' })
      .int('displayOrder must be an integer')
      .min(0, 'displayOrder cannot be negative')
      .optional()
      .default(0),
    isActive: z.boolean().optional().default(true),
  })
  .strip()

export const updateSectionSchema = createSectionSchema
  .partial()
  .strip()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one section field to update',
  })

export const createHotspotSchema = z
  .object({
    hotspotId: z
      .string({ required_error: 'hotspotId is required' })
      .trim()
      .toLowerCase()
      .regex(
        SLUG_REGEX,
        'hotspotId must contain lowercase letters, numbers, and hyphens only',
      ),
    furnitureName: z
      .string({ required_error: 'furnitureName is required' })
      .trim()
      .min(1, 'furnitureName is required')
      .max(100, 'furnitureName cannot exceed 100 characters'),
    furnitureType: z.string().trim().max(60).optional().default(''),
    tagline: z.string().trim().max(200).optional().default(''),
    x: z
      .number({ required_error: 'x coordinate is required', invalid_type_error: 'x must be a number' })
      .finite('x must be finite')
      .min(0, 'x coordinate must be between 0 and 100')
      .max(100, 'x coordinate must be between 0 and 100'),
    y: z
      .number({ required_error: 'y coordinate is required', invalid_type_error: 'y must be a number' })
      .finite('y must be finite')
      .min(0, 'y coordinate must be between 0 and 100')
      .max(100, 'y coordinate must be between 0 and 100'),
    product: optionalObjectIdSchema.default(null),
    category: optionalObjectIdSchema.default(null),
    collection: optionalObjectIdSchema.default(null),
    destinationUrl: optionalUrlOrPathSchema.optional().default(''),
    thumbnail: optionalUrlOrPathSchema.optional().default(''),
    active: z.boolean().optional().default(true),
    displayOrder: z
      .number({ invalid_type_error: 'displayOrder must be a number' })
      .int('displayOrder must be an integer')
      .min(0, 'displayOrder cannot be negative')
      .optional()
      .default(0),
  })
  .strip()
  .refine(
    (data) =>
      Boolean(
        data.product ||
          data.category ||
          data.collection ||
          (data.destinationUrl && data.destinationUrl.trim() !== ''),
      ),
    {
      message:
        'Provide at least one destination reference (product, category, collection) or destinationUrl',
    },
  )

export const updateHotspotSchema = z
  .object({
    furnitureName: z.string().trim().min(1).max(100).optional(),
    furnitureType: z.string().trim().max(60).optional(),
    tagline: z.string().trim().max(200).optional(),
    x: z.number().finite().min(0).max(100).optional(),
    y: z.number().finite().min(0).max(100).optional(),
    product: optionalObjectIdSchema,
    category: optionalObjectIdSchema,
    collection: optionalObjectIdSchema,
    destinationUrl: optionalUrlOrPathSchema.optional(),
    thumbnail: optionalUrlOrPathSchema.optional(),
    active: z.boolean().optional(),
    displayOrder: z.number().int().min(0).optional(),
  })
  .strip()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one hotspot field to update',
  })
