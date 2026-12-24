import { z } from 'zod'
import { REVIEW_STATUS_VALUES } from '../constants/enums.js'

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, 'Invalid identifier format')

const imageUrlSchema = z
  .string()
  .trim()
  .max(500, 'Image URL cannot exceed 500 characters')
  .refine(
    (val) =>
      val.startsWith('https://') ||
      val.startsWith('http://') ||
      val.startsWith('/'),
    'Image must be a valid http(s) URL or relative path',
  )

function sanitizePlainText(value) {
  return String(value ?? '')
    .replace(/\0/g, '')
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
}

export const listProductReviewsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(10),
    sort: z
      .enum(['newest', 'highest-rating', 'lowest-rating'])
      .optional()
      .default('newest'),
  })
  .strip()

export const createReviewSchema = z
  .object({
    productId: objectIdSchema,
    rating: z.coerce
      .number({ required_error: 'Rating is required' })
      .int('Rating must be a whole number between 1 and 5')
      .min(1, 'Rating must be between 1 and 5')
      .max(5, 'Rating must be between 1 and 5'),
    title: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(140, 'Review title cannot exceed 140 characters'))
      .optional()
      .default(''),
    comment: z
      .string({ required_error: 'Review comment is required' })
      .transform(sanitizePlainText)
      .pipe(
        z
          .string()
          .min(10, 'Review comment must be at least 10 characters long')
          .max(2000, 'Review comment cannot exceed 2000 characters'),
      ),
    images: z
      .array(imageUrlSchema)
      .max(5, 'You can attach up to 5 images per review')
      .optional()
      .default([]),
  })
  .strip()

export const updateReviewSchema = z
  .object({
    rating: z.coerce
      .number()
      .int('Rating must be a whole number between 1 and 5')
      .min(1, 'Rating must be between 1 and 5')
      .max(5, 'Rating must be between 1 and 5')
      .optional(),
    title: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(140, 'Review title cannot exceed 140 characters'))
      .optional(),
    comment: z
      .string()
      .transform(sanitizePlainText)
      .pipe(
        z
          .string()
          .min(10, 'Review comment must be at least 10 characters long')
          .max(2000, 'Review comment cannot exceed 2000 characters'),
      )
      .optional(),
    images: z
      .array(imageUrlSchema)
      .max(5, 'You can attach up to 5 images per review')
      .optional(),
  })
  .strip()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one review field to update',
  })

export const listAdminReviewsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(12),
    status: z.enum(REVIEW_STATUS_VALUES).optional(),
    productId: objectIdSchema.optional(),
  })
  .strip()

export const moderateReviewStatusSchema = z
  .object({
    status: z.enum(REVIEW_STATUS_VALUES),
    note: z
      .string()
      .transform(sanitizePlainText)
      .pipe(z.string().max(500, 'Moderation note cannot exceed 500 characters'))
      .optional()
      .default(''),
  })
  .strip()
