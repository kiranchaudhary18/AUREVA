import { z } from 'zod'

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/

export const addCartItemSchema = z
  .object({
    productId: z
      .string({ required_error: 'productId is required' })
      .trim()
      .regex(OBJECT_ID_REGEX, 'productId must be a valid MongoDB ObjectId'),
    quantity: z
      .number({ invalid_type_error: 'quantity must be a number' })
      .int('quantity must be a positive integer')
      .min(1, 'quantity must be at least 1')
      .max(99, 'quantity cannot exceed 99 per request')
      .optional()
      .default(1),
    selectedColor: z
      .string()
      .trim()
      .max(60, 'selectedColor cannot exceed 60 characters')
      .optional()
      .default(''),
    selectedMaterial: z
      .string()
      .trim()
      .max(80, 'selectedMaterial cannot exceed 80 characters')
      .optional()
      .default(''),
  })
  .strip()

export const updateCartItemSchema = z
  .object({
    quantity: z
      .number({ invalid_type_error: 'quantity must be a number' })
      .int('quantity must be a positive integer')
      .min(1, 'quantity must be at least 1')
      .max(99, 'quantity cannot exceed 99')
      .optional(),
    selectedColor: z
      .string()
      .trim()
      .max(60, 'selectedColor cannot exceed 60 characters')
      .optional(),
    selectedMaterial: z
      .string()
      .trim()
      .max(80, 'selectedMaterial cannot exceed 80 characters')
      .optional(),
  })
  .strip()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update (quantity, selectedColor, or selectedMaterial)',
  })

const guestCartItemSchema = z
  .object({
    productId: z.string().trim().max(160).optional().default(''),
    slug: z.string().trim().toLowerCase().max(160).optional().default(''),
    quantity: z.coerce
      .number({ invalid_type_error: 'quantity must be a number' })
      .int('quantity must be a positive integer')
      .min(1, 'quantity must be at least 1')
      .max(99, 'quantity cannot exceed 99 per item')
      .optional()
      .default(1),
    selectedColor: z.string().trim().max(60).optional().default(''),
    selectedMaterial: z.string().trim().max(80).optional().default(''),
  })
  .strip()
  .refine((item) => Boolean(item.productId || item.slug), {
    message: 'Each guest cart item must include productId or slug',
  })

export const mergeGuestCartSchema = z
  .object({
    items: z
      .array(guestCartItemSchema)
      .max(50, 'Cannot merge more than 50 cart items at once')
      .default([]),
  })
  .strip()
