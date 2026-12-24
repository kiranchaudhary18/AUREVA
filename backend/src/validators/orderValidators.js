import { z } from 'zod'
import {
  ORDER_STATUS_VALUES,
  PAYMENT_METHOD_VALUES,
  PAYMENT_STATUS_VALUES,
} from '../constants/enums.js'

const optionalDateString = z
  .string()
  .trim()
  .optional()
  .refine(
    (val) => !val || !Number.isNaN(Date.parse(val)),
    'Invalid date format',
  )

export const listOrdersQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(10),
    orderStatus: z.enum(ORDER_STATUS_VALUES).optional(),
    paymentStatus: z.enum(PAYMENT_STATUS_VALUES).optional(),
    startDate: optionalDateString,
    endDate: optionalDateString,
  })
  .strip()

export const listAdminOrdersQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(12),
    orderStatus: z.enum(ORDER_STATUS_VALUES).optional(),
    paymentStatus: z.enum(PAYMENT_STATUS_VALUES).optional(),
    paymentMethod: z.enum(PAYMENT_METHOD_VALUES).optional(),
    search: z.string().trim().max(120).optional(),
    startDate: optionalDateString,
    endDate: optionalDateString,
  })
  .strip()

export const cancelOrderSchema = z
  .object({
    reason: z
      .string()
      .trim()
      .max(500, 'Cancellation reason cannot exceed 500 characters')
      .optional()
      .default('Cancelled by customer'),
  })
  .strip()

export const updateOrderStatusSchema = z
  .object({
    orderStatus: z.enum(ORDER_STATUS_VALUES),
    note: z
      .string()
      .trim()
      .max(500, 'Status note cannot exceed 500 characters')
      .optional()
      .default(''),
  })
  .strip()

export const updatePaymentStatusSchema = z
  .object({
    paymentStatus: z.enum(PAYMENT_STATUS_VALUES),
    note: z
      .string()
      .trim()
      .max(500, 'Payment status note cannot exceed 500 characters')
      .optional()
      .default(''),
  })
  .strip()
