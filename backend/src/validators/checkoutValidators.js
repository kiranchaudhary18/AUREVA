import { z } from 'zod'
import { DELIVERY_METHOD_VALUES, PAYMENT_METHOD_VALUES } from '../constants/enums.js'

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, 'Invalid identifier format')

const optionalObjectIdSchema = z
  .union([objectIdSchema, z.literal(''), z.null()])
  .optional()
  .transform((val) => (val ? val : undefined))

const baseCheckoutFields = {
  addressId: objectIdSchema,
  billingAddressId: optionalObjectIdSchema,
  offerId: optionalObjectIdSchema,
  deliveryMethod: z.enum(DELIVERY_METHOD_VALUES).optional().default('standard'),
  notes: z.string().trim().max(1000, 'Notes cannot exceed 1000 characters').optional().default(''),
}

/**
 * Intentionally strips any client-supplied price, discount, tax, shipping, or total fields.
 */
export const checkoutSummarySchema = z
  .object({
    ...baseCheckoutFields,
    paymentMethod: z.enum(PAYMENT_METHOD_VALUES).optional().default('online'),
  })
  .strip()

export const createPaymentOrderSchema = z
  .object({
    ...baseCheckoutFields,
  })
  .strip()

export const verifyPaymentSchema = z
  .object({
    razorpayOrderId: z.string().trim().min(1, 'razorpayOrderId is required').max(120),
    razorpayPaymentId: z.string().trim().min(1, 'razorpayPaymentId is required').max(120),
    razorpaySignature: z.string().trim().min(1, 'razorpaySignature is required').max(256),
    checkoutReference: z.string().trim().max(64).optional(),
  })
  .strip()

export const placeCodOrderSchema = z
  .object({
    ...baseCheckoutFields,
  })
  .strip()
