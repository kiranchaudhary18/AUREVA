import { z } from 'zod'

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/

export const addWishlistItemSchema = z
  .object({
    productId: z
      .string({ required_error: 'productId is required' })
      .trim()
      .regex(OBJECT_ID_REGEX, 'productId must be a valid MongoDB ObjectId'),
  })
  .strip()

export const moveWishlistToCartSchema = z
  .object({
    quantity: z
      .number({ invalid_type_error: 'quantity must be a number' })
      .int('quantity must be a positive integer')
      .min(1, 'quantity must be at least 1')
      .max(99, 'quantity cannot exceed 99')
      .optional()
      .default(1),
    selectedColor: z.string().trim().max(60).optional(),
    selectedMaterial: z.string().trim().max(80).optional(),
  })
  .strip()

const guestWishlistItemSchema = z
  .object({
    productId: z.string().trim().max(160).optional().default(''),
    slug: z.string().trim().toLowerCase().max(160).optional().default(''),
  })
  .strip()
  .refine((item) => Boolean(item.productId || item.slug), {
    message: 'Each guest wishlist item must include productId or slug',
  })

export const mergeGuestWishlistSchema = z
  .object({
    items: z
      .array(guestWishlistItemSchema)
      .max(100, 'Cannot merge more than 100 wishlist items at once')
      .default([]),
  })
  .strip()
